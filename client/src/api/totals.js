import api from "./client";

export const getSummary = async () => (await api.get("/totals/summary")).data.data;