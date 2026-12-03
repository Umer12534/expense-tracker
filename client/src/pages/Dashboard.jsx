import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Plus, RefreshCw, AlertCircle } from "lucide-react";
import { getSummary, getTotals } from "../api/totals";
import SummaryCards from "../components/SummaryCards";
import BudgetBar from "../components/BudgetBar";
import CategoryChart from "../components/CategoryChart";
import PerUserTotals from "../components/PerUserTotals";
import TotalsChart from "../components/TotalsChart";
import Spinner from "../components/Spinner";
import { getErrorMessage } from "../utils/getErrorMessage";

const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";

export default function Dashboard() {
    const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
        queryKey: ["summary"],
        queryFn: getSummary,
    });

    // last 12 months (the server picks this range when none is sent)
    const trend = useQuery({
        queryKey: ["totals", "monthly", "default"],
        queryFn: () => getTotals("monthly"),
    });

    if (isLoading) return <Spinner />;

    if (isError) {
        return (
        <div className="flex items-center gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} />
            <span className="flex-1">{getErrorMessage(error)}</span>
            <button
            onClick={() => refetch()}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
            >
            Try again
            </button>
        </div>
        );
    }

    return (
        <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
            <div className="flex items-center gap-2">
            <button
                onClick={() => {
                refetch();
                trend.refetch();
                }}
                aria-label="Refresh"
                title="Refresh"
                className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-emerald-700"
            >
                <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            </button>
            <Link
                to="/add"
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
            >
                <Plus size={16} /> Add expense
            </Link>
            </div>
        </div>

        <SummaryCards summary={data} />
        <BudgetBar budget={data.budget} />

        <div className="grid gap-4 md:grid-cols-2">
            <CategoryChart perCategory={data.perCategory} />
            <PerUserTotals perUser={data.perUser} />
        </div>

        <div className={card}>
            <p className="mb-2 text-sm font-medium text-slate-600">Monthly trend (last 12 months)</p>
            {trend.isLoading && <Spinner />}
            {trend.isError && <p className="text-sm text-red-700">{getErrorMessage(trend.error)}</p>}
            {trend.data && <TotalsChart buckets={trend.data.buckets} unit="monthly" />}
        </div>
        </div>
    );
}