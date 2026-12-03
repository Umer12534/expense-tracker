import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Lock, Mail, User, Home } from "lucide-react";
import Logo from "../components/Logo";
import { signup } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name")
      .max(60, "At most 60 characters"),
    groupName: z
      .string()
      .trim()
      .min(2, "Enter a group name")
      .max(60, "At most 60 characters"),
    email: z.string().trim().email("Enter a valid email"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .max(72, "At most 72 characters"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const inputClass = (hasError) =>
  `w-full rounded-lg border bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:ring-4 ${
    hasError
      ? "border-red-400 focus:ring-red-100"
      : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
  }`;

const FIELDS = [
  ["name", "Your name", "text", "name", User, "Umer"],
  ["groupName", "Group name", "text", "organization", Home, "Our household"],
  ["email", "Email", "email", "email", Mail, "you@example.com"],
];

export default function Signup() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [show, setShow] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (formValues) => {
    const values = { ...formValues };
    delete values.confirmPassword;
    setServerError("");
    try {
      await signup(values); // server creates the group + your Admin account and logs you in
      await refreshUser();
      navigate("/", { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        noValidate
      >
        <Logo size={40} />
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Create your group
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            You become the group Admin and can add the other members after
            signing up.
          </p>
        </div>

        {serverError && (
          <p
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {serverError}
          </p>
        )}

        {FIELDS.map(([name, label, type, autoComplete, Icon, placeholder]) => (
          <div key={name}>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor={name}
            >
              {label}
            </label>
            <div className="relative">
              <Icon
                size={16}
                className="absolute left-3.5 top-3 text-slate-400"
              />
              <input
                id={name}
                type={type}
                autoComplete={autoComplete}
                placeholder={placeholder}
                className={inputClass(errors[name])}
                {...register(name)}
              />
            </div>
            {errors[name] && (
              <p className="mt-1 text-xs text-red-600">
                {errors[name].message}
              </p>
            )}
          </div>
        ))}

        {[
          ["password", "Password"],
          ["confirmPassword", "Confirm password"],
        ].map(([name, label]) => (
          <div key={name}>
            <label
              className="mb-1 block text-sm font-medium text-slate-700"
              htmlFor={name}
            >
              {label}
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-3 text-slate-400"
              />
              <input
                id={name}
                type={show ? "text" : "password"}
                autoComplete="new-password"
                className={`${inputClass(errors[name])} pr-10`}
                {...register(name)}
              />
              {name === "password" && (
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1.5 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              )}
            </div>
            {errors[name] && (
              <p className="mt-1 text-xs text-red-600">
                {errors[name].message}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
        >
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {isSubmitting ? "Creating..." : "Create account"}
        </button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-emerald-700 hover:underline"
          >
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
