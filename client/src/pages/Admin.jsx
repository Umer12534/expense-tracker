import { useState } from "react";
import { Users, Tag, Wallet } from "lucide-react";
import AdminUsers from "../components/AdminUsers";
import AdminItems from "../components/AdminItems";
import AdminBudget from "../components/AdminBudget";

const TABS = [
  ["users", "Users", Users],
  ["items", "Items", Tag],
  ["budget", "Budget", Wallet],
];

export default function Admin() {
  const [tab, setTab] = useState("users");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Admin</h1>

      <div role="tablist" className="flex gap-2 border-b border-slate-200">
        {TABS.map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === key
                ? "border-emerald-600 text-emerald-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === "users" && <AdminUsers />}
      {tab === "items" && <AdminItems />}
      {tab === "budget" && <AdminBudget />}
    </div>
  );
}
