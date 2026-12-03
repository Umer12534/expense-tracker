import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, KeyRound, Loader2, TriangleAlert } from "lucide-react";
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

// 0-4 score for the strength bar
const strength = (pw = "") => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
};
const LEVELS = [
    ["Too short", "bg-slate-300", "text-slate-500"],
    ["Weak", "bg-red-500", "text-red-600"],
    ["Fair", "bg-amber-500", "text-amber-600"],
    ["Good", "bg-lime-500", "text-lime-600"],
    ["Strong", "bg-emerald-500", "text-emerald-600"],
];

export default function ChangePassword() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState("");
    const [visible, setVisible] = useState({});

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema) });

    const newPw = watch("newPassword");
    const score = strength(newPw);
    const [levelText, levelBar, levelColor] = LEVELS[score];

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
        <div className="mb-4 flex items-center gap-3">
            <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
            <KeyRound size={20} />
            </span>
            <h1 className="text-xl font-semibold text-slate-900">Change password</h1>
        </div>

        {user.mustChangePassword && (
            <p className="mb-4 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            <TriangleAlert size={16} /> You must set your own password before you continue.
            </p>
        )}

        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            noValidate
        >
            {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                {serverError}
            </p>
            )}

            {fields.map(([name, label, autoComplete]) => (
            <div key={name}>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor={name}>
                {label}
                </label>
                <div className="relative">
                <input
                    id={name}
                    type={visible[name] ? "text" : "password"}
                    autoComplete={autoComplete}
                    className={`w-full rounded-lg border px-3 py-2.5 pr-10 text-sm outline-none transition focus:ring-4 ${
                    errors[name]
                        ? "border-red-400 focus:ring-red-100"
                        : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                    }`}
                    {...register(name)}
                />
                <button
                    type="button"
                    onClick={() => setVisible((v) => ({ ...v, [name]: !v[name] }))}
                    aria-label={visible[name] ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1.5 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    {visible[name] ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                </div>
                {errors[name] && <p className="mt-1 text-xs text-red-600">{errors[name].message}</p>}

                {name === "newPassword" && newPw && (
                <div className="mt-2">
                    <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                        <span
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-colors ${
                            i <= score ? levelBar : "bg-slate-200"
                        }`}
                        />
                    ))}
                    </div>
                    <p className={`mt-1 text-xs ${levelColor}`}>{levelText}</p>
                </div>
                )}
            </div>
            ))}

            <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
            >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? "Saving..." : "Save password"}
            </button>
        </form>
        </div>
    );
}