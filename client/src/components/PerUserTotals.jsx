import { formatRs } from "../utils/money";

export default function PerUserTotals({ perUser }) {
    const sum = perUser.reduce((s, u) => s + u.totalPaisa, 0);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="mb-3 text-sm text-slate-500">This month by user</p>

        {perUser.length === 0 && <p className="text-sm text-slate-400">No users.</p>}

        <div className="space-y-4">
            {perUser.map((u) => {
            const share = sum > 0 ? (u.totalPaisa / sum) * 100 : 0;
            return (
                <div key={u.userId}>
                <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-slate-900">{u.name}</span>
                    <span className="text-slate-700">{formatRs(u.total)}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-slate-700" style={{ width: `${share}%` }} />
                </div>
                </div>
            );
            })}
        </div>
        </div>
    );
}