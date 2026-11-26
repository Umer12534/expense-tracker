import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getSummary, getTotals } from "../api/totals";
import SummaryCards from "../components/SummaryCards";
import BudgetBar from "../components/BudgetBar";
import CategoryChart from "../components/CategoryChart";
import PerUserTotals from "../components/PerUserTotals";
import TotalsChart from "../components/TotalsChart";
import Spinner from "../components/Spinner";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function Dashboard() {
    const { data, isLoading, isError, error, refetch } = useQuery({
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
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            {getErrorMessage(error)}{" "}
            <button onClick={() => refetch()} className="underline">
            Try again
            </button>
        </div>
        );
    }

    return (
        <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
            <Link
            to="/add"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
            Add expense
            </Link>
        </div>

        <SummaryCards summary={data} />
        <BudgetBar budget={data.budget} />

        <div className="grid gap-4 md:grid-cols-2">
            <CategoryChart perCategory={data.perCategory} />
            <PerUserTotals perUser={data.perUser} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-sm text-slate-500">Monthly trend (last 12 months)</p>
            {trend.isLoading && <Spinner />}
            {trend.isError && (
            <p className="text-sm text-red-700">{getErrorMessage(trend.error)}</p>
            )}
            {trend.data && <TotalsChart buckets={trend.data.buckets} unit="monthly" />}
        </div>
        </div>
    );
}