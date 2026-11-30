import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllItems, updateItem } from "../api/admin";
import { CATEGORIES } from "../utils/constants";
import { getErrorMessage } from "../utils/getErrorMessage";
import Spinner from "./Spinner";

const inputClass =
  "rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-500";

export default function AdminItems() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const { data: items, isLoading, isError, error: loadError } = useQuery({
    queryKey: ["items", "admin"],
    queryFn: getAllItems,
  });

  const mutation = useMutation({
    mutationFn: updateItem,
    onSuccess: () => {
      // names and categories show on the list, reports and charts
      for (const key of ["items", "expenses", "summary", "totals"]) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
      setEditingId(null);
    },
    onError: (e) => setError(getErrorMessage(e)),
  });

  const save = (patch) => {
    setError("");
    if (patch.name !== undefined) {
      const name = patch.name.trim();
      if (!name) {
        setError("Item name is required.");
        return;
      }
      if (name.length > 60) {
        setError("Item name can be at most 60 characters.");
        return;
      }
      patch = { ...patch, name };
    }
    mutation.mutate(patch);
  };

  if (isLoading) return <Spinner />;
  if (isError)
    return (
      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {getErrorMessage(loadError)}
      </p>
    );

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        Archived items leave the dropdown but old expenses keep working. New items are added from
        the Add expense form.
      </p>

      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {items.length === 0 && (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No items yet.
        </p>
      )}

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
        {items.map((item) => (
          <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className={`min-w-0 flex-1 ${item.isArchived ? "opacity-60" : ""}`}>
              {editingId === item._id ? (
                <div className="flex gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className={`${inputClass} flex-1`}
                    aria-label={`Rename ${item.name}`}
                    aria-invalid={!draft.trim() || draft.trim().length > 60}
                    maxLength={60}
                    autoFocus
                  />
                  <button
                    onClick={() => save({ id: item._id, name: draft })}
                    disabled={mutation.isPending || !draft.trim() || draft.trim().length > 60}
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <p className="font-medium text-slate-900">
                  {item.name}
                  {item.isArchived && (
                    <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                      archived
                    </span>
                  )}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm">
              <select
                value={item.category}
                onChange={(e) => save({ id: item._id, category: e.target.value })}
                disabled={mutation.isPending}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  setError("");
                  setEditingId(item._id);
                  setDraft(item.name);
                }}
                className="text-slate-700 underline"
              >
                Rename
              </button>
              <button
                onClick={() => save({ id: item._id, isArchived: !item.isArchived })}
                disabled={mutation.isPending}
                className={`underline disabled:opacity-50 ${
                  item.isArchived ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {item.isArchived ? "Restore" : "Archive"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
