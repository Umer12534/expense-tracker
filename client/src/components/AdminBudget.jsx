import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { setBudget } from "../api/admin";
import { getSummary } from "../api/totals";
import { formatRs } from "../utils/money";
import { getErrorMessage } from "../utils/getErrorMessage";
import Spinner from "./Spinner";

export default function AdminBudget() {
  const queryClient = useQueryClient();
  const [value, setValue] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  const { data, isLoading } = useQuery({ queryKey: ["summary"], queryFn: getSummary });

  const mutation = useMutation({
    mutationFn: setBudget,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      setValue("");
      setMessage({
        type: "ok",
        text: res.budget === null ? "Budget removed." : `Budget saved: ${formatRs(res.budget)}`,
      });
    },
    onError: (e) => setMessage({ type: "error", text: getErrorMessage(e) }),
  });

  const save = (e) => {
    e.preventDefault();
    const text = value.trim();
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(text) || Number(text) <= 0) {
      setMessage({ type: "error", text: "Enter an amount above 0 (max 2 decimals)." });
      return;
    }
    setMessage({ type: "", text: "" });
    mutation.mutate(text);
  };

  const remove = () => {
    if (window.confirm("Remove the monthly budget?")) {
      setMessage({ type: "", text: "" });
      mutation.mutate(null);
    }
  };

  if (isLoading) return <Spinner />;
  const current = data?.budget.budget;

  return (
    <div className="w-full max-w-xl space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:rounded-xl sm:p-6">
      <div>
        <p className="text-sm text-slate-500">Current monthly budget</p>
        <p className="break-words text-2xl font-semibold text-slate-900 sm:text-3xl">
          {current === null ? "Not set" : formatRs(current)}
        </p>
      </div>

      {message.text && (
        <p
          className={`break-words rounded-md px-3 py-2 text-sm ${
            message.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </p>
      )}

      <form onSubmit={save} className="space-y-3">
        <label className="block text-sm text-slate-600" htmlFor="budget">
          New budget (Rs.)
        </label>
        <input
          id="budget"
          type="text"
          inputMode="decimal"
          placeholder="e.g. 50000"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={message.type === "error"}
          maxLength={10}
          className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-base outline-none focus:border-slate-500 sm:text-sm"
        />
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="min-h-11 flex-1 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {mutation.isPending ? "Saving..." : "Save budget"}
          </button>
          {current !== null && (
            <button
              type="button"
              onClick={remove}
              disabled={mutation.isPending}
              className="min-h-11 w-full rounded-md border border-slate-300 px-4 py-2 text-sm text-red-600 hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
            >
              Remove
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
