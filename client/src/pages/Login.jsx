import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Users,
  BarChart3,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-white py-3 pl-11 pr-3 text-sm outline-none transition focus:ring-4 ${
    hasError
      ? "border-red-400 focus:ring-red-100"
      : "border-slate-300 hover:border-slate-400 focus:border-emerald-500 focus:ring-emerald-100"
  }`;

const iconClass =
  "pointer-events-none absolute left-4 top-3.5 text-slate-400 transition group-focus-within:text-emerald-600";

const POINTS = [
  [Users, "One shared list", "Every entry shows who added it."],
  [BarChart3, "Clear totals", "Daily, weekly and monthly spending."],
  [
    ShieldCheck,
    "Private to your group",
    "Only your group members can see the list.",
  ],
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
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-900 p-12 text-white lg:flex">
        {/* soft decoration */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-teal-400/10" />
        <div className="pointer-events-none absolute bottom-40 right-10 h-24 w-24 rounded-full border-4 border-white/10" />

        <div className="relative">
          <Logo size={44} light />
        </div>

        <div className="relative">
          <h2 className="max-w-md text-4xl font-bold leading-tight">
            Know where the household money goes.
          </h2>
          <ul className="mt-10 space-y-4">
            {POINTS.map(([Icon, title, text]) => (
              <li
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15"
              >
                <span className="rounded-xl bg-white/20 p-2.5">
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

        <p className="relative text-sm text-emerald-100">
          Amounts in Rs. · Pakistan time
        </p>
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
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Log in to see and add expenses.
            </p>
          </div>

          {serverError && (
            <p
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {serverError}
            </p>
          )}

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-700"
              htmlFor="email"
            >
              Email
            </label>
            <div className="group relative">
              <Mail size={18} className={iconClass} />
              <input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="you@example.com"
                className={inputClass(errors.email)}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-700"
              htmlFor="password"
            >
              Password
            </label>
            <div className="group relative">
              <Lock size={18} className={iconClass} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className={`${inputClass(errors.password)} pr-11`}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-400">
              Forgot your password? Ask your Admin to reset it.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/30 transition hover:bg-emerald-700 hover:shadow-md active:scale-[0.98] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : null}
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            New here?
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            to="/signup"
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 active:scale-[0.98]"
          >
            Create a group
            <ArrowRight
              size={16}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </form>
      </main>
    </div>
  );
}
