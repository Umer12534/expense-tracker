import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  CalendarRange,
  CalendarClock,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { getTotals } from "../api/totals";
import TotalsChart from "../components/TotalsChart";
import Spinner from "../components/Spinner";
import { formatRs } from "../utils/money";
import {
  formatDate,
  formatMonth,
  formatShort,
  todayString,
} from "../utils/date";
import { getErrorMessage } from "../utils/getErrorMessage";

const UNITS = [
  ["daily", "Daily", CalendarDays],
  ["weekly", "Weekly", CalendarRange],
  ["monthly", "Monthly", CalendarClock],
];

const periodLabel = (b, unit) => {
  if (unit === "daily") return formatDate(b.start);
  if (unit === "weekly")
    return `${formatShort(b.start)} – ${formatDate(b.end)}`;
  return formatMonth(b.start);
};

// quick ranges, built from todayString() (YYYY-MM-DD)
const pad = (n) => String(n).padStart(2, "0");
const toStr = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = (n) => {
  const [y, m, d] = todayString().split("-").map(Number);
  return toStr(new Date(y, m - 1, d - n));
};
const monthStart = () => `${todayString().slice(0, 7)}-01`;

const PRESETS = [
  ["Last 7 days", () => [daysAgo(6), todayString()]],
  ["Last 30 days", () => [daysAgo(29), todayString()]],
  ["This month", () => [monthStart(), todayString()]],
];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

export default function Reports() {
  const [unit, setUnit] = useState("daily");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["totals", unit, from, to],
    queryFn: () => getTotals(unit, { from, to }),
    enabled: !from || !to || from <= to,
  });

  const rangeError = from && to && from > to;

  // the default range is different for each unit, so reset it when switching
  const changeUnit = (next) => {
    setUnit(next);
    setFrom("");
    setTo("");
  };

  const reset = () => {
    setFrom("");
    setTo("");
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Reports</h1>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* Unit switch */}
        <div className="flex gap-2 border-b border-slate-200">
          {UNITS.map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => changeUnit(key)}
              className={`-mb-px flex items-center gap-1.5 border-b-2 px-3.5 py-2 text-sm font-medium transition ${
                unit === key
                  ? "border-emerald-600 text-emerald-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        {/* Date range */}
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-medium text-slate-500">
            From
            <input
              type="date"
              value={from}
              max={to || todayString()}
              onChange={(e) => setFrom(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>

          <label className="text-xs font-medium text-slate-500">
            To
            <input
              type="date"
              value={to}
              min={from || undefined}
              max={todayString()}
              onChange={(e) => setTo(e.target.value)}
              className={`${inputClass} mt-1`}
            />
          </label>

          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw size={14} /> Reset range
          </button>
        </div>

        {/* Quick ranges */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(([label, make]) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                const [f, t] = make();
                setFrom(f);
                setTo(t);
              }}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 active:scale-95"
            >
              {label}
            </button>
          ))}
        </div>

        {rangeError && (
          <p className="text-xs text-red-600" role="alert">
            The start date must be before the end date.
          </p>
        )}
      </div>

      {isLoading && <Spinner />}

      {isError && (
        <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle size={16} /> {getErrorMessage(error)}
        </p>
      )}

      {data && (
        <>
          <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-sm">
            <p className="text-sm text-emerald-100">
              {formatDate(data.from)} to {formatDate(data.to)}
            </p>
            <p className="mt-1 text-3xl font-bold">{formatRs(data.total)}</p>
            <p className="text-xs text-emerald-100">
              {data.count} {data.count === 1 ? "entry" : "entries"}
            </p>
            {unit !== "daily" && (
              <p className="mt-2 text-xs text-emerald-100">
                Ranges are extended to full{" "}
                {unit === "weekly" ? "weeks (Monday to Sunday)" : "months"}.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <TotalsChart buckets={data.buckets} unit={unit} />
          </div>

          <div className="max-h-96 overflow-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Period</th>
                  <th className="px-4 py-3 text-right">Entries</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[...data.buckets].reverse().map((b) => (
                  <tr
                    key={b.start}
                    className={`transition hover:bg-emerald-50/60 ${
                      b.count === 0 ? "text-slate-400" : ""
                    }`}
                  >
                    <td className="px-4 py-2">{periodLabel(b, unit)}</td>
                    <td className="px-4 py-2 text-right">{b.count}</td>
                    <td className="whitespace-nowrap px-4 py-2 text-right font-medium">
                      {formatRs(b.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
