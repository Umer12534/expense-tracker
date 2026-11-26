import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { changePassword } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const schema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(8, "At least 8 characters").max(72, "At most 72 characters"),
        confirmPassword: z.string().min(1, "Confirm your new password"),
    })
    .refine((d) => d.newPassword === d.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

    const fields = [
    ["currentPassword", "Current password", "current-password"],
    ["newPassword", "New password", "new-password"],
    ["confirmPassword", "Confirm new password", "new-password"],
    ];

    export default function ChangePassword() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema) });

    const onSubmit = async ({ currentPassword, newPassword }) => {
        setServerError("");
        try {
        await changePassword({ currentPassword, newPassword });
        await refreshUser(); // mustChangePassword becomes false
        navigate("/", { replace: true });
        } catch (error) {
        setServerError(getErrorMessage(error));
        }
    };

    return (
        <div className="mx-auto max-w-sm">
        <h1 className="mb-4 text-xl font-semibold text-slate-900">Change password</h1>

        {user.mustChangePassword && (
            <p className="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            You must set your own password before you continue.
            </p>
        )}

        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            noValidate
        >
            {serverError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
            )}

            {fields.map(([name, label, autoComplete]) => (
            <div key={name}>
                <label className="mb-1 block text-sm text-slate-600" htmlFor={name}>
                {label}
                </label>
                <input
                id={name}
                type="password"
                autoComplete={autoComplete}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500"
                {...register(name)}
                />
                {errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name].message}</p>}
            </div>
            ))}

            <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
            {isSubmitting ? "Saving..." : "Save password"}
            </button>
        </form>
        </div>
    );
}