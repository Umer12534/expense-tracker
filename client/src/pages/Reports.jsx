import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTotals } from "../api/totals";
import TotalsChart from "../components/TotalsChart";
import Spinner from "../components/Spinner";
import { formatRs } from "../utils/money";
import { formatDate, formatMonth, formatShort, todayString } from "../utils/date";
import { getErrorMessage } from "../utils/getErrorMessage";

const UNITS = [
    ["daily", "Daily"],
    ["weekly", "Weekly"],
    ["monthly", "Monthly"],
];

const periodLabel = (b, unit) => {
    if (unit === "daily") return formatDate(b.start);
    if (unit === "weekly") return `${formatShort(b.start)} – ${formatDate(b.end)}`;
    return formatMonth(b.start);
};

const inputClass =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500";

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

    return (
        <div className="space-y-4">
        <h1 className="text-xl font-semibold text-slate-900">Reports</h1>

        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex gap-1">
            {UNITS.map(([key, label]) => (
                <button
                key={key}
                onClick={() => changeUnit(key)}
                className={`rounded-md px-3 py-2 text-sm font-medium ${
                    unit === key
                    ? "bg-slate-900 text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
                >
                {label}
                </button>
            ))}
            </div>

            <label className="text-xs text-slate-500">
            From
            <input
                type="date"
                value={from}
                max={to || todayString()}
                onChange={(e) => setFrom(e.target.value)}
                className={`${inputClass} mt-1`}
            />
            </label>

            <label className="text-xs text-slate-500">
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

            {rangeError && (
            <p className="basis-full text-xs text-red-600" role="alert">
                The start date must be before the end date.
            </p>
            )}

            <button
            type="button"
            onClick={() => {
                setFrom("");
                setTo("");
            }}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
            Reset range
            </button>
        </div>

        {isLoading && <Spinner />}

        {isError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {getErrorMessage(error)}
            </p>
        )}

        {data && (
            <>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">
                {formatDate(data.from)} to {formatDate(data.to)}
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{formatRs(data.total)}</p>
                <p className="text-xs text-slate-400">
                {data.count} {data.count === 1 ? "entry" : "entries"}
                </p>
                {unit !== "daily" && (
                <p className="mt-2 text-xs text-slate-400">
                    Ranges are extended to full {unit === "weekly" ? "weeks (Monday to Sunday)" : "months"}.
                </p>
                )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <TotalsChart buckets={data.buckets} unit={unit} />
            </div>

            <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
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
                    <tr key={b.start} className={b.count === 0 ? "text-slate-400" : ""}>
                        <td className="px-4 py-2">{periodLabel(b, unit)}</td>
                        <td className="px-4 py-2 text-right">{b.count}</td>
                        <td className="whitespace-nowrap px-4 py-2 text-right">{formatRs(b.total)}</td>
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
