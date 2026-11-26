import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const schema = z.object({
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(1, "Password is required"),
    });

    export default function Login() {
    const { login } = useAuth();
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema) });

    // after a successful login, PublicRoute moves the user to the dashboard
    const onSubmit = async (values) => {
        setServerError("");
        try {
        await login(values);
        } catch (error) {
        setServerError(getErrorMessage(error));
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            noValidate
        >
            <h1 className="text-xl font-semibold text-slate-900">Log in</h1>

            {serverError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
            )}

            <div>
            <label className="mb-1 block text-sm text-slate-600" htmlFor="email">
                Email
            </label>
            <input
                id="email"
                type="email"
                autoComplete="email"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                {...register("email")}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
            <label className="mb-1 block text-sm text-slate-600" htmlFor="password">
                Password
            </label>
            <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                {...register("password")}
            />
            {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
            </div>

            <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
            {isSubmitting ? "Logging in..." : "Log in"}
            </button>

            <p className="text-center text-xs text-slate-400">
            No sign up. Ask your Admin for an account.
            </p>
        </form>
        </div>
    );
}