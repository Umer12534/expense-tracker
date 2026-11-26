import { asyncHandler } from "../utils/asyncHandler.js";
import { buildCsv } from "../services/export.service.js";
import { todayString } from "../utils/date.js";

export const exportCsv = asyncHandler(async (req, res) => {
    const csv = await buildCsv(req.user, req.validatedQuery);

    res
        .status(200)
        .set({
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="expenses-${todayString()}.csv"`,
        })
        .send(csv);
});