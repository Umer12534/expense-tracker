import api from "./client";

export const getItems = async () => (await api.get("/items")).data.data.items;

export const createItem = async (values) => (await api.post("/items", values)).data.data.item;