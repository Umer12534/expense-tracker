import api from "./client";

export const login = async (credentials) =>
    (await api.post("/auth/login", credentials)).data.data.user;

export const signup = async (values) =>
    (await api.post("/auth/signup", values)).data.data.user;

export const logout = async () => api.post("/auth/logout");

export const getMe = async () => (await api.get("/auth/me")).data.data.user;

export const changePassword = async (values) =>
    api.post("/auth/change-password", values);
