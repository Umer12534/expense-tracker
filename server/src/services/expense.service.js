import mongoose from "mongoose";
import { Expense } from "../models/expense.model.js";
import { Item } from "../models/item.model.js";
import { ApiError } from "../utils/ApiError.js";
import { todayString, dateToUTC, utcToDateString } from "../utils/date.js";

const { ObjectId } = mongoose.Types;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const POPULATE = [
    { path: "itemId", select: "name category" },
    { path: "userId", select: "name" },
];

// what the frontend receives
const toDto = (e, viewer) => ({
    _id: e._id,
    date: utcToDateString(e.expenseDate),
    amountPaisa: e.amountPaisa,
    amount: e.amountPaisa / 100,
    note: e.note || "",
    item: e.itemId ? { _id: e.itemId._id, name: e.itemId.name, category: e.itemId.category } : null,
    addedBy: e.userId ? { _id: e.userId._id, name: e.userId.name } : null,
    canEdit: viewer.role === "admin" || String(e.userId?._id) === String(viewer._id),
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
});

// one filter used by list (and later by totals and export)
export const buildExpenseFilter = async (user, q = {}) => {
    const filter = { groupId: user.groupId, deletedAt: null };

    if (q.userId) filter.userId = new ObjectId(q.userId);

    if (q.from || q.to) {
        filter.expenseDate = {};
        if (q.from) filter.expenseDate.$gte = dateToUTC(q.from);
        if (q.to) filter.expenseDate.$lte = dateToUTC(q.to);
    }

    // category and search live on the item, so find matching items first
    if (q.category || q.search) {
        const itemFilter = { groupId: user.groupId };
        if (q.category) itemFilter.category = q.category;
        if (q.search) itemFilter.nameKey = { $regex: escapeRegex(q.search.toLowerCase()) };

        let ids = await Item.find(itemFilter).distinct("_id");
        if (q.itemId) ids = ids.filter((id) => id.equals(q.itemId));
        filter.itemId = { $in: ids };
    } else if (q.itemId) {
        filter.itemId = new ObjectId(q.itemId);
    }

    return filter;
};

// the item must belong to the user's group and not be archived
const assertItemUsable = async (user, itemId) => {
    const item = await Item.findOne({ _id: itemId, groupId: user.groupId });
    if (!item) throw new ApiError(404, "Item not found");
    if (item.isArchived) throw new ApiError(400, "This item is archived");
};

const assertDateAllowed = (dateText) => {
    if (dateText > todayString()) throw new ApiError(400, "Date cannot be in the future");
};

const getEditableExpense = async (user, id) => {
    if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid expense id");

    const expense = await Expense.findOne({ _id: id, groupId: user.groupId, deletedAt: null });
    if (!expense) throw new ApiError(404, "Expense not found");

    if (user.role !== "admin" && !expense.userId.equals(user._id)) {
        throw new ApiError(403, "You can only change your own entries");
    }
    return expense;
};

export const listExpenses = async (user, q) => {
    const filter = await buildExpenseFilter(user, q);

    const [rows, total] = await Promise.all([
        Expense.find(filter)
            .sort({ expenseDate: -1, createdAt: -1 }) // newest first
            .skip((q.page - 1) * q.limit)
            .limit(q.limit)
            .populate(POPULATE),
        Expense.countDocuments(filter),
    ]);

    return {
        expenses: rows.map((e) => toDto(e, user)),
        pagination: {
            page: q.page,
            limit: q.limit,
            total,
            totalPages: Math.ceil(total / q.limit),
        },
    };
};

export const createExpense = async (user, { amountPaisa, itemId, expenseDate, note }) => {
    const dateText = expenseDate || todayString();
    assertDateAllowed(dateText);
    await assertItemUsable(user, itemId);

    const expense = await Expense.create({
        groupId: user.groupId, // from the login
        userId: user._id, // from the login, never from the request
        itemId,
        amountPaisa,
        expenseDate: dateToUTC(dateText),
        note,
    });

    await expense.populate(POPULATE);
    return toDto(expense, user);
};

export const updateExpense = async (user, id, { amountPaisa, itemId, expenseDate, note }) => {
    const expense = await getEditableExpense(user, id);

    if (itemId && !expense.itemId.equals(itemId)) {
        await assertItemUsable(user, itemId);
        expense.itemId = itemId;
    }
    if (expenseDate) {
        assertDateAllowed(expenseDate);
        expense.expenseDate = dateToUTC(expenseDate);
    }
    if (amountPaisa !== undefined) expense.amountPaisa = amountPaisa;
    if (note !== undefined) expense.note = note;

    expense.updatedBy = user._id;
    await expense.save();

    await expense.populate(POPULATE);
    return toDto(expense, user);
};

export const deleteExpense = async (user, id) => {
    const expense = await getEditableExpense(user, id);

    expense.deletedAt = new Date(); // soft delete
    expense.updatedBy = user._id;
    await expense.save();
};