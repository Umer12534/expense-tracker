import { Expense } from "../models/expense.model.js";
import { ApiError } from "../utils/ApiError.js";
import { buildExpenseFilter } from "./expense.service.js";
import { utcToDateString } from "../utils/date.js";

const MAX_ROWS = 50000;

const cell = (value) => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // blocks Excel formulas
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const buildCsv = async (user, q) => {
    const filter = await buildExpenseFilter(user, q);

    const count = await Expense.countDocuments(filter);
    if (count > MAX_ROWS) {
        throw new ApiError(400, `Too many rows (${count}). Choose a shorter date range`);
    }

    const rows = await Expense.find(filter)
        .sort({ expenseDate: 1, createdAt: 1 })
        .populate("itemId", "name category")
        .populate("userId", "name")
        .lean();

    const lines = [["Date", "Item", "Category", "Amount (Rs.)", "Added by", "Note"]];
    for (const e of rows) {
        lines.push([
            utcToDateString(e.expenseDate),
            e.itemId?.name,
            e.itemId?.category,
            (e.amountPaisa / 100).toFixed(2),
            e.userId?.name,
            e.note,
        ]);
    }

    // BOM at the start so Excel reads the text correctly
    return "\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
};