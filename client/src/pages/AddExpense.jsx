import ExpenseForm from "../components/ExpenseForm";

export default function AddExpense() {
    return (
        <div className="mx-auto max-w-md">
        <h1 className="mb-4 text-xl font-semibold text-slate-900">Add expense</h1>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <ExpenseForm />
        </div>
        </div>
    );
}