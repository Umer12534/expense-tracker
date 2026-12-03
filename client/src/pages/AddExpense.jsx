import { Link } from "react-router-dom";
import { ArrowLeft, PlusCircle } from "lucide-react";
import ExpenseForm from "../components/ExpenseForm";

export default function AddExpense() {
    return (
        <div className="mx-auto max-w-md">
        <Link
            to="/expenses"
            className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 transition hover:text-emerald-700"
        >
            <ArrowLeft size={16} /> Back to expenses
        </Link>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-emerald-50 px-6 py-4">
            <span className="rounded-lg bg-emerald-600 p-2 text-white">
                <PlusCircle size={20} />
            </span>
            <div>
                <h1 className="text-lg font-semibold text-slate-900">Add expense</h1>
                <p className="text-xs text-slate-500">Pick an item, enter the amount, save.</p>
            </div>
            </div>
            <div className="p-6">
            <ExpenseForm />
            </div>
        </div>
        </div>
    );
}