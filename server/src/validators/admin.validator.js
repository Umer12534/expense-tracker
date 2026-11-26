import { amount } from "./expense.validator.js";
import { z } from "zod";
import { email, password } from "./auth.validator.js";

export const createUserSchema = z.object({
    name: z.string().trim().min(1, "Name is required").max(60),
    email,
    password,
    role: z.enum(["admin", "user"]).optional(),
});

export const updateUserSchema = z
    .object({
        isActive: z.boolean().optional(),
        newPassword: password.optional(),
    })
    .refine((d) => d.isActive !== undefined || d.newPassword !== undefined, {
        message: "Nothing to update",
    });

// rupees in, paisa out; null removes the budget
export const budgetSchema = z.object({
    budget: amount.nullable(),
});