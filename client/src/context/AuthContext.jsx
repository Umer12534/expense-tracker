import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import * as authApi from "../api/auth";
import { setAuthFailureHandler } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const queryClient = useQueryClient();
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);

    // on page load, ask the server "who am I?"
    useEffect(() => {
        let active = true;
        authApi
        .getMe()
        .then((u) => active && setUser(u))
        .catch(() => active && setUser(null))
        .finally(() => active && setInitializing(false));
        return () => {
        active = false;
        };
    }, []);

    // the session could not be refreshed: clear everything
    useEffect(() => {
        setAuthFailureHandler(() => {
        queryClient.clear();
        setUser(null);
        });
    }, [queryClient]);

    const login = useCallback(async (credentials) => {
        const u = await authApi.login(credentials);
        setUser(u);
        return u;
    }, []);

    const logout = useCallback(async () => {
        try {
        await authApi.logout();
        } finally {
        queryClient.clear(); // never show the old user's data to the next user
        setUser(null);
        }
    }, [queryClient]);

    const refreshUser = useCallback(async () => {
        setUser(await authApi.getMe());
    }, []);

    const value = useMemo(
        () => ({ user, initializing, isAdmin: user?.role === "admin", login, logout, refreshUser }),
        [user, initializing, login, logout, refreshUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
    return ctx;
};