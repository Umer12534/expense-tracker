import { z } from "zod";
import { CATEGORIES } from "../constants.js";
import { toPaisa } from "../utils/money.js";
import { isRealDate } from "../utils/date.js";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const dateString = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .refine(isRealDate, "Not a real date");

// accepts 150, 150.5, "150.50"; rejects 0, negative, text, 3+ decimals, above 9,999,999.99
export const amount = z
    .union([z.string(), z.number()])
    .transform((v) => String(v).trim())
    .pipe(
        z
            .string()
            .regex(/^\d{1,7}(\.\d{1,2})?$/, "Enter a valid amount (max 2 decimals, up to 9,999,999.99)")
            .refine((s) => toPaisa(s) > 0, "Amount must be greater than 0")
    )
    .transform(toPaisa);

const note = z.string().trim().max(200, "At most 200 characters");

export const createExpenseSchema = z
    .object({
        amount,
        itemId: objectId,
        expenseDate: dateString.optional(),
        note: note.optional(),
    })
    .transform(({ amount, ...rest }) => ({ ...rest, amountPaisa: amount }));

export const updateExpenseSchema = z
    .object({
        amount: amount.optional(),
        itemId: objectId.optional(),
        expenseDate: dateString.optional(),
        note: note.optional(),
    })
    .refine((d) => Object.values(d).some((v) => v !== undefined), {
        message: "Nothing to update",
    })
    .transform(({ amount, ...rest }) => ({ ...rest, amountPaisa: amount }));

export const listQuerySchema = z
    .object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
        userId: objectId.optional(),
        itemId: objectId.optional(),
        category: z.enum(CATEGORIES).optional(),
        from: dateString.optional(),
        to: dateString.optional(),
        search: z.string().trim().max(60).optional(),
    })
    .refine((d) => !d.from || !d.to || d.from <= d.to, {
        message: "'from' must not be after 'to'",
        path: ["from"],
    });