import axios from "axios";

    const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api/v1",
    timeout: 15000,
    withCredentials: true, // sends the login cookies
    });

    // a 401 on these must never trigger a refresh
    const NO_REFRESH = ["/auth/login", "/auth/refresh-token", "/auth/logout"];

    // AuthContext sets this, so the app can log the user out when the session is over
    let onAuthFailure = () => {};
    export const setAuthFailureHandler = (fn) => {
    onAuthFailure = fn;
    };

    let refreshPromise = null; // one refresh at a time, shared by all failed requests

    api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const canRefresh =
        error.response?.status === 401 &&
        original &&
        !original._retry &&
        !NO_REFRESH.some((url) => original.url?.startsWith(url));

        if (!canRefresh) return Promise.reject(error);

        original._retry = true;
            try {
            refreshPromise ??= api.post("/auth/refresh-token").finally(() => {
                refreshPromise = null;
            });
            await refreshPromise;
            return api(original); // try the original request again
            } catch (refreshError) {
            onAuthFailure();
            return Promise.reject(refreshError);
            }
        }
);

export default api;
