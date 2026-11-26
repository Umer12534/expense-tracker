import api from "./client";

// remove empty filters so they are not sent
export const cleanParams = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== "" && v != null));

export const getExpenses = async (filters) =>
  (await api.get("/expenses", { params: cleanParams(filters) })).data.data;

export const createExpense = async (values) =>
  (await api.post("/expenses", values)).data.data.expense;

export const updateExpense = async ({ id, ...values }) =>
  (await api.patch(`/expenses/${id}`, values)).data.data.expense;

export const deleteExpense = async (id) => api.delete(`/expenses/${id}`);

export const exportCsv = async (filters) => {
  try {
    const res = await api.get("/export/csv", {
      params: cleanParams(filters),
      responseType: "blob",
    });
    const url = URL.createObjectURL(res.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expenses.csv";
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    // errors come back as a blob too, so read the message out of it
    if (error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {
        // keep the original error
      }
    }
    throw error;
  }
};