import { formatRs } from "../utils/money";
import { formatDate } from "../utils/date";

function Actions({ expense, onEdit, onDelete, disabled }) {
    if (!expense.canEdit) return null;
    return (
        <div className="flex gap-3 text-sm">
        <button onClick={() => onEdit(expense)} className="text-slate-700 underline hover:text-slate-950">
            Edit
        </button>
        <button
            onClick={() => onDelete(expense)}
            disabled={disabled}
            className="text-red-600 underline hover:text-red-800 disabled:opacity-50"
        >
            Delete
        </button>
        </div>
    );
    }

    export default function ExpenseTable({ expenses, onEdit, onDelete, busy }) {
    if (expenses.length === 0) {
        return (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No expenses found.
        </p>
        );
    }

    return (
        <>
        {/* phone: cards */}
        <div className="space-y-3 sm:hidden">
            {expenses.map((e) => (
            <div key={e._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                <div>
                    <p className="font-medium text-slate-900">{e.item?.name}</p>
                    <p className="text-xs text-slate-500">
                    {formatDate(e.date)} · {e.item?.category} · {e.addedBy?.name}
                    </p>
                </div>
                <p className="font-semibold text-slate-900">{formatRs(e.amount)}</p>
                </div>
                {e.note && <p className="mt-2 text-sm text-slate-600">{e.note}</p>}
                <div className="mt-3">
                <Actions expense={e} onEdit={onEdit} onDelete={onDelete} disabled={busy} />
                </div>
            </div>
            ))}
        </div>

        {/* computer: table */}
        <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
            <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Added by</th>
                <th className="px-4 py-3">Note</th>
                <th className="px-4 py-3">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {expenses.map((e) => (
                <tr key={e._id}>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(e.date)}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{e.item?.name}</td>
                    <td className="px-4 py-3">{e.item?.category}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">{formatRs(e.amount)}</td>
                    <td className="px-4 py-3">{e.addedBy?.name}</td>
                    <td className="max-w-[14rem] truncate px-4 py-3 text-slate-600">{e.note}</td>
                    <td className="px-4 py-3">
                    <Actions expense={e} onEdit={onEdit} onDelete={onDelete} disabled={busy} />
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        </>
    );
    }
