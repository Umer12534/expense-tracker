import { Expense } from "../models/expense.model.js";
import { User } from "../models/user.model.js";
import { Group } from "../models/group.model.js";
import { ApiError } from "../utils/ApiError.js";
import { CATEGORIES } from "../constants.js";
import { buildExpenseFilter } from "./expense.service.js";
import {
    todayString,
    dateToUTC,
    utcToDateString,
    addDays,
    addMonths,
    weekStart,
    weekEnd,
    monthStart,
    monthEnd,
} from "../utils/date.js";

const MAX_DAYS = { day: 366, week: 1830, month: 1830 };
const money = (paisa) => paisa / 100;

// ---------- daily / weekly / monthly ----------

const sumByBucket = async (filter, unit) => {
    const rows = await Expense.aggregate([
        { $match: filter },
        {
            $group: {
                _id: {
                    $dateTrunc: {
                        date: "$expenseDate",
                        unit,
                        ...(unit === "week" && { startOfWeek: "monday" }),
                    },
                },
                total: { $sum: "$amountPaisa" },
                count: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);
    return new Map(rows.map((r) => [utcToDateString(r._id), r]));
};

// every day / week / month in the range, so empty ones show as 0
const buildBuckets = (unit, from, to) => {
    const buckets = [];
    let cur = from;
    while (cur <= to) {
        if (unit === "day") {
            buckets.push({ start: cur, end: cur });
            cur = addDays(cur, 1);
        } else if (unit === "week") {
            buckets.push({ start: cur, end: addDays(cur, 6) });
            cur = addDays(cur, 7);
        } else {
            buckets.push({ start: cur, end: monthEnd(cur) });
            cur = addMonths(cur, 1);
        }
    }
    return buckets;
};

const defaultFrom = (unit, to) => {
    if (unit === "day") return addDays(to, -29); // last 30 days
    if (unit === "week") return addDays(weekStart(to), -77); // last 12 weeks
    return addMonths(monthStart(to), -11); // last 12 months
};

export const getTotals = async (user, unit, q) => {
    const rawTo = q.to || todayString();
    const rawFrom = q.from || defaultFrom(unit, rawTo);

    // widen to full weeks / full months
    const from = unit === "week" ? weekStart(rawFrom) : unit === "month" ? monthStart(rawFrom) : rawFrom;
    const to = unit === "week" ? weekEnd(rawTo) : unit === "month" ? monthEnd(rawTo) : rawTo;

    if (from > to) throw new ApiError(400, "'from' must not be after 'to'");

    const days = (dateToUTC(to) - dateToUTC(from)) / 86400000 + 1;
    if (days > MAX_DAYS[unit]) {
        throw new ApiError(400, `Date range too long (max ${MAX_DAYS[unit]} days)`);
    }

    // same filter logic as the expense list
    const filter = await buildExpenseFilter(user, { ...q, from, to });
    const found = await sumByBucket(filter, unit);

    const buckets = buildBuckets(unit, from, to).map((b) => {
        const row = found.get(b.start);
        const totalPaisa = row?.total ?? 0;
        return { ...b, totalPaisa, total: money(totalPaisa), count: row?.count ?? 0 };
    });

    const totalPaisa = buckets.reduce((sum, b) => sum + b.totalPaisa, 0);
    const count = buckets.reduce((sum, b) => sum + b.count, 0);

    return { unit, from, to, buckets, totalPaisa, total: money(totalPaisa), count };
};

// ---------- dashboard summary ----------

export const getSummary = async (user) => {
    const today = todayString();
    const wFrom = weekStart(today);
    const wTo = weekEnd(today);
    const mFrom = monthStart(today);
    const mTo = monthEnd(today);

    const match = (from, to) => ({
        groupId: user.groupId,
        deletedAt: null,
        expenseDate: { $gte: dateToUTC(from), $lte: dateToUTC(to) },
    });

    const sumRange = async (from, to) => {
        const [r] = await Expense.aggregate([
            { $match: match(from, to) },
            { $group: { _id: null, total: { $sum: "$amountPaisa" }, count: { $sum: 1 } } },
        ]);
        const totalPaisa = r?.total ?? 0;
        return { totalPaisa, total: money(totalPaisa), count: r?.count ?? 0 };
    };

    const [todayT, weekT, monthT, byUser, byCategory, users, group] = await Promise.all([
        sumRange(today, today),
        sumRange(wFrom, wTo),
        sumRange(mFrom, mTo),
        Expense.aggregate([
            { $match: match(mFrom, mTo) },
            { $group: { _id: "$userId", total: { $sum: "$amountPaisa" } } },
        ]),
        Expense.aggregate([
            { $match: match(mFrom, mTo) },
            { $lookup: { from: "items", localField: "itemId", foreignField: "_id", as: "item" } },
            { $unwind: "$item" },
            { $group: { _id: "$item.category", total: { $sum: "$amountPaisa" } } },
        ]),
        User.find({ groupId: user.groupId }).select("name isActive"),
        Group.findById(user.groupId),
    ]);

    const userTotals = new Map(byUser.map((r) => [String(r._id), r.total]));
    const perUser = users
        .filter((u) => u.isActive || userTotals.has(String(u._id)))
        .map((u) => {
            const totalPaisa = userTotals.get(String(u._id)) ?? 0;
            return { userId: u._id, name: u.name, totalPaisa, total: money(totalPaisa) };
        });

    const categoryTotals = new Map(byCategory.map((r) => [r._id, r.total]));
    const perCategory = CATEGORIES.map((category) => {
        const totalPaisa = categoryTotals.get(category) ?? 0;
        return { category, totalPaisa, total: money(totalPaisa) };
    });

    const budgetPaisa = group?.monthlyBudget > 0 ? group.monthlyBudget : null;
    const percent = budgetPaisa ? Math.round((monthT.totalPaisa / budgetPaisa) * 1000) / 10 : null;

    return {
        today: todayT,
        thisWeek: { from: wFrom, to: wTo, ...weekT },
        thisMonth: { from: mFrom, to: mTo, ...monthT },
        perUser,
        perCategory,
        budget: {
            budgetPaisa,
            budget: budgetPaisa ? money(budgetPaisa) : null,
            spentPaisa: monthT.totalPaisa,
            percent,
            exceeded: budgetPaisa ? monthT.totalPaisa > budgetPaisa : false,
        },
    };
};