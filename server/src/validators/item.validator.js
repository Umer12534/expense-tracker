import { z } from "zod";
import { CATEGORIES } from "../constants.js";

// trim, then turn "  fresh   milk " into "fresh milk"
const name = z
    .string()
    .trim()
    .min(1, "Item name is required")
    .max(60, "At most 60 characters")
    .transform((s) => s.replace(/\s+/g, " "));

export const createItemSchema = z.object({
    name,
    category: z.enum(CATEGORIES).optional(),
});

export const updateItemSchema = z
    .object({
        name: name.optional(),
        category: z.enum(CATEGORIES).optional(),
        isArchived: z.boolean().optional(),
    })
    .refine((d) => Object.values(d).some((v) => v !== undefined), {
        message: "Nothing to update",
    });