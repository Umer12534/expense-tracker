import { useState } from "react";
import AdminUsers from "../components/AdminUsers";
import AdminItems from "../components/AdminItems";
import AdminBudget from "../components/AdminBudget";

const TABS = [
  ["users", "Users"],
  ["items", "Items"],
  ["budget", "Budget"],
];

export default function Admin() {
  const [tab, setTab] = useState("users");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Admin</h1>

      <div className="flex gap-1">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-md px-4 py-2 text-sm font-medium ${
              tab === key
                ? "bg-slate-900 text-white"
                : "border border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "users" && <AdminUsers />}
      {tab === "items" && <AdminItems />}
      {tab === "budget" && <AdminBudget />}
    </div>
  );
}