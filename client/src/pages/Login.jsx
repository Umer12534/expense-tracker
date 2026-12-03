import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Lock, Mail, Users, BarChart3, ShieldCheck } from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const schema = z.object({
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(1, "Password is required"),
});

const inputClass = (hasError) =>
    `w-full rounded-lg border bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:ring-4 ${
        hasError
        ? "border-red-400 focus:ring-red-100"
        : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
    }`;

    const POINTS = [
    [Users, "One shared list", "Every entry shows who added it."],
    [BarChart3, "Clear totals", "Daily, weekly and monthly spending."],
    [ShieldCheck, "Private to your group", "Only people your Admin adds can log in."],
    ];

export default function Login() {
    const { login } = useAuth();
    const [serverError, setServerError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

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
        <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
        {/* Brand panel */}
        <aside className="hidden flex-col justify-between from-emerald-600 to-teal-800 p-12 text-white lg:flex">
            <Logo size={44} light />
            <div>
            <h2 className="max-w-md text-4xl font-bold leading-tight">
                Know where the household money goes.
            </h2>
            <ul className="mt-10 space-y-6">
                {POINTS.map(([Icon, title, text]) => (
                <li key={title} className="flex items-start gap-4">
                    <span className="rounded-lg bg-white/15 p-2.5">
                    <Icon size={20} />
                    </span>
                    <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="text-sm text-emerald-100">{text}</span>
                    </span>
                </li>
                ))}
            </ul>
            </div>
            <p className="text-sm text-emerald-100">Amounts in Rs. · Pakistan time</p>
        </aside>

        {/* Form */}
        <main className="flex items-center justify-center px-4 py-10">
            <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full max-w-sm space-y-5"
            noValidate
            >
            <div className="lg:hidden">
                <Logo size={40} />
            </div>

            <div>
                <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
                <p className="mt-1 text-sm text-slate-500">Log in to see and add expenses.</p>
            </div>

            {serverError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                {serverError}
                </p>
            )}

            <div>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">
                Email
                </label>
                <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputClass(errors.email)}
                    {...register("email")}
                />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">
                Password
                </label>
                <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className={`${inputClass(errors.password)} pr-10`}
                    {...register("password")}
                />
                <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1.5 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                </div>
                {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
            >
                {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                {isSubmitting ? "Logging in..." : "Log in"}
            </button>

            <p className="text-center text-xs text-slate-400">
                No sign up. Ask your Admin for an account.
            </p>
            </form>
        </main>
        </div>
    );
}