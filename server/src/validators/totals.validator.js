import { z } from "zod";
import { CATEGORIES } from "../constants.js";
import { objectId, dateString } from "./expense.validator.js";

export const totalsQuerySchema = z
    .object({
        from: dateString.optional(),
        to: dateString.optional(),
        userId: objectId.optional(),
        itemId: objectId.optional(),
        category: z.enum(CATEGORIES).optional(),
        search: z.string().trim().max(60).optional(),
    })
    .refine((d) => !d.from || !d.to || d.from <= d.to, {
        message: "'from' must not be after 'to'",
        path: ["from"],
    });