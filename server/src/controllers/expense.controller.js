import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as expenseService from "../services/expense.service.js";

export const listExpenses = asyncHandler(async (req, res) => {
    const data = await expenseService.listExpenses(req.user, req.validatedQuery);
    res.status(200).json(new ApiResponse(200, data));
});

export const createExpense = asyncHandler(async (req, res) => {
    const expense = await expenseService.createExpense(req.user, req.body);
    res.status(201).json(new ApiResponse(201, { expense }, "Expense added"));
});

export const updateExpense = asyncHandler(async (req, res) => {
    const expense = await expenseService.updateExpense(req.user, req.params.id, req.body);
    res.status(200).json(new ApiResponse(200, { expense }, "Expense updated"));
});

export const deleteExpense = asyncHandler(async (req, res) => {
    await expenseService.deleteExpense(req.user, req.params.id);
    res.status(200).json(new ApiResponse(200, null, "Expense deleted"));
});