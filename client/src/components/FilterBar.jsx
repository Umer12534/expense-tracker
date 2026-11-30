import { CATEGORIES } from "../utils/constants";
import { todayString } from "../utils/date";

const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500";

export default function FilterBar({ filters, search, onSearch, onChange, onClear, users, items }) {
    const set = (key) => (e) => onChange({ [key]: e.target.value });
    const rangeError = filters.from && filters.to && filters.from > filters.to;

    return (
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input
            type="text"
            placeholder="Search item..."
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className={inputClass}
            aria-label="Search expenses by item"
        />

        <select value={filters.userId} onChange={set("userId")} className={inputClass}>
            <option value="">All users</option>
            {users.map((u) => (
            <option key={u.userId} value={u.userId}>
                {u.name}
            </option>
            ))}
        </select>

        <select value={filters.category} onChange={set("category")} className={inputClass}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
            ))}
        </select>

        <select value={filters.itemId} onChange={set("itemId")} className={inputClass}>
            <option value="">All items</option>
            {items.map((i) => (
            <option key={i._id} value={i._id}>
                {i.name}
            </option>
            ))}
        </select>

        <label className="text-xs text-slate-500">
            From
            <input
            type="date"
            value={filters.from}
            max={filters.to || todayString()}
            onChange={set("from")}
            className={`${inputClass} mt-1`}
            />
        </label>

        <label className="text-xs text-slate-500">
            To
            <input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            max={todayString()}
            onChange={set("to")}
            className={`${inputClass} mt-1`}
            />
        </label>

        {rangeError && (
            <p className="sm:col-span-2 text-xs text-red-600" role="alert">
            The start date must be before the end date.
            </p>
        )}

        <div className="flex items-end sm:col-span-2">
            <button
            type="button"
            onClick={onClear}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
            Clear filters
            </button>
        </div>
        </div>
    );
}
