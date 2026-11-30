import { formatRs } from "../utils/money";

export default function BudgetBar({ budget }) {
    if (!budget || budget.budget === null) {
        return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
            No monthly budget set.
        </div>
        );
    }

    const percent = Number.isFinite(Number(budget.percent)) ? Number(budget.percent) : 0;
    const width = Math.min(Math.max(percent, 0), 100);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-baseline justify-between">
            <p className="text-sm text-slate-500">Monthly budget</p>
            <p className={`text-sm font-medium ${budget.exceeded ? "text-red-600" : "text-slate-700"}`}>
            {percent}%
            </p>
        </div>

        <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Monthly budget usage"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={percent}
        >
            <div
            className={`h-full rounded-full transition-[width] duration-500 ease-out ${budget.exceeded ? "bg-red-500" : "bg-emerald-500"}`}
            style={{ width: `${width}%` }}
            />
        </div>

        <p className="mt-2 text-sm text-slate-600">
            {formatRs(budget.spentPaisa / 100)} of {formatRs(budget.budget)}
        </p>

        {budget.exceeded && (
            <p className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            Budget crossed by {formatRs((budget.spentPaisa - budget.budgetPaisa) / 100)}.
            </p>
        )}
        </div>
    );
}
