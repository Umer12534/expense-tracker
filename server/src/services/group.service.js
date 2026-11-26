import { Group } from "../models/group.model.js";
import { ApiError } from "../utils/ApiError.js";

export const setMonthlyBudget = async (admin, budgetPaisa) => {
    const update = budgetPaisa === null
        ? { $unset: { monthlyBudget: 1 } }
        : { $set: { monthlyBudget: budgetPaisa } };

    const group = await Group.findByIdAndUpdate(admin.groupId, update, { returnDocument: "after" });
    if (!group) throw new ApiError(404, "Group not found");

    const paisa = group.monthlyBudget ?? null;
    return { budgetPaisa: paisa, budget: paisa === null ? null : paisa / 100 };
};