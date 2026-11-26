import { formatRs } from "../utils/money";

function Card({ label, data }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">{formatRs(data.total)}</p>
        <p className="mt-1 text-xs text-slate-400">
            {data.count} {data.count === 1 ? "entry" : "entries"}
        </p>
        </div>
    );
}

export default function SummaryCards({ summary }) {
    return (
        <div className="grid gap-4 sm:grid-cols-3">
        <Card label="Today" data={summary.today} />
        <Card label="This week" data={summary.thisWeek} />
        <Card label="This month" data={summary.thisMonth} />
        </div>
    );
}