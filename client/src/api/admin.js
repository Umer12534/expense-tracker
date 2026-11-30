import api from "./client";

export const getUsers = async () => (await api.get("/admin/users")).data.data.users;

export const createUser = async (values) =>
    (await api.post("/admin/users", values)).data.data.user;

export const updateUser = async ({ id, ...values }) =>
    (await api.patch(`/admin/users/${id}`, values)).data.data.user;

// budget in rupees, or null to remove it
export const setBudget = async (budget) =>
    (await api.patch("/admin/budget", { budget })).data.data;

// admin sees archived items too
export const getAllItems = async () =>
    (await api.get("/items", { params: { includeArchived: true } })).data.data.items;

export const updateItem = async ({ id, ...values }) =>
    (await api.patch(`/items/${id}`, values)).data.data.item;