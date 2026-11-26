import api from "./client";
import { cleanParams } from "./expenses";

export const getSummary = async () => (await api.get("/totals/summary")).data.data;

// unit: "daily" | "weekly" | "monthly"
export const getTotals = async (unit, params = {}) =>
    (await api.get(`/totals/${unit}`, { params: cleanParams(params) })).data.data;