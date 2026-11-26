import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import * as totalsService from "../services/totals.service.js";

const makeTotals = (unit) =>
    asyncHandler(async (req, res) => {
        const data = await totalsService.getTotals(req.user, unit, req.validatedQuery);
        res.status(200).json(new ApiResponse(200, data));
    });

export const daily = makeTotals("day");
export const weekly = makeTotals("week");
export const monthly = makeTotals("month");

export const summary = asyncHandler(async (req, res) => {
    const data = await totalsService.getSummary(req.user);
    res.status(200).json(new ApiResponse(200, data));
});