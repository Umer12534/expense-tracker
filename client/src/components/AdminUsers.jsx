import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { createUser, getUsers, updateUser } from "../api/admin";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/getErrorMessage";
import Modal from "./Modal";
import Spinner from "./Spinner";

const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500";
const primaryBtn =
  "rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60";

const password = z.string().min(8, "At least 8 characters").max(72, "At most 72 characters");

const createSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  email: z.string().trim().email("Enter a valid email"),
  password,
  role: z.enum(["user", "admin"]),
});

const resetSchema = z.object({ newPassword: password });

function CreateUserForm({ onDone }) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(createSchema), defaultValues: { role: "user" } });

  const mutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      onDone();
    },
    onError: (e) => setServerError(getErrorMessage(e)),
  });

  const submit = (values) => {
    setServerError("");
    mutation.mutate(values);
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      {serverError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      )}

      {[
        ["name", "Name", "text"],
        ["email", "Email", "email"],
        ["password", "Temporary password", "text"],
      ].map(([key, label, type]) => (
        <div key={key}>
          <label className="mb-1 block text-sm text-slate-600" htmlFor={key}>
            {label}
          </label>
          <input id={key} type={type} className={inputClass} autoComplete="off" {...register(key)} />
          {errors[key] && <p className="mt-1 text-xs text-red-600">{errors[key].message}</p>}
        </div>
      ))}

      <div>
        <label className="mb-1 block text-sm text-slate-600" htmlFor="role">
          Role
        </label>
        <select id="role" className={inputClass} {...register("role")}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <p className="text-xs text-slate-500">
        The user must set their own password at first login.
      </p>

      <div className="flex gap-2">
        <button type="submit" disabled={mutation.isPending} className={`flex-1 ${primaryBtn}`}>
          {mutation.isPending ? "Creating..." : "Create user"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function ResetPasswordForm({ user, onDone }) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetSchema) });

  const mutation = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      onDone();
    },
    onError: (e) => setServerError(getErrorMessage(e)),
  });

  const submit = ({ newPassword }) => {
    setServerError("");
    mutation.mutate({ id: user._id, newPassword });
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      {serverError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
      )}
      <div>
        <label className="mb-1 block text-sm text-slate-600" htmlFor="newPassword">
          New temporary password for {user.name}
        </label>
        <input
          id="newPassword"
          type="text"
          autoComplete="off"
          className={inputClass}
          {...register("newPassword")}
        />
        {errors.newPassword && (
          <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>
        )}
      </div>
      <p className="text-xs text-slate-500">
        They are logged out and must choose a new password at next login.
      </p>
      <div className="flex gap-2">
        <button type="submit" disabled={mutation.isPending} className={`flex-1 ${primaryBtn}`}>
          {mutation.isPending ? "Saving..." : "Reset password"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function AdminUsers() {
  const { user: me } = useAuth();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState(null);
  const [actionError, setActionError] = useState("");

  const { data: users, isLoading, isError, error } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: getUsers,
  });

  const toggle = useMutation({
    mutationFn: updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
    },
    onError: (e) => setActionError(getErrorMessage(e)),
  });

  const handleToggle = (u) => {
    const action = u.isActive ? "Deactivate" : "Activate";
    if (window.confirm(`${action} ${u.name}?`)) {
      setActionError("");
      toggle.mutate({ id: u._id, isActive: !u.isActive });
    }
  };

  if (isLoading) return <Spinner />;
  if (isError)
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {getErrorMessage(error)}
      </p>
    );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Deactivated users cannot log in, but their old entries keep their name.
        </p>
        <button onClick={() => setCreating(true)} className={primaryBtn}>
          New user
        </button>
      </div>

      {actionError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>
      )}

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
        {users.map((u) => (
          <div key={u._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className={u.isActive ? "" : "opacity-60"}>
              <p className="font-medium text-slate-900">
                {u.name}
                {u._id === me._id && <span className="ml-1 text-xs text-slate-400">(you)</span>}
              </p>
              <p className="text-sm text-slate-500">{u.email}</p>
              <div className="mt-1 flex flex-wrap gap-1 text-xs">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">{u.role}</span>
                {!u.isActive && (
                  <span className="rounded bg-red-100 px-1.5 py-0.5 text-red-700">inactive</span>
                )}
                {u.mustChangePassword && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                    must change password
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-3 text-sm">
              <button onClick={() => setResetting(u)} className="text-slate-700 underline">
                Reset password
              </button>
              {u._id !== me._id && (
                <button
                  onClick={() => handleToggle(u)}
                  disabled={toggle.isPending}
                  className={`underline disabled:opacity-50 ${
                    u.isActive ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {u.isActive ? "Deactivate" : "Activate"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {creating && (
        <Modal title="New user" onClose={() => setCreating(false)}>
          <CreateUserForm onDone={() => setCreating(false)} />
        </Modal>
      )}
      {resetting && (
        <Modal title="Reset password" onClose={() => setResetting(null)}>
          <ResetPasswordForm user={resetting} onDone={() => setResetting(null)} />
        </Modal>
      )}
    </div>
  );
}