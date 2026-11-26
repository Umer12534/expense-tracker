import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatRs } from "../utils/money";

const COLORS = {
    Food: "#10b981",
    Transport: "#3b82f6",
    Bills: "#f59e0b",
    Health: "#ef4444",
    Other: "#64748b",
};

export default function CategoryChart({ perCategory }) {
    const data = perCategory.filter((c) => c.total > 0);

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="mb-2 text-sm text-slate-500">This month by category</p>

        {data.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">No spending this month.</p>
        ) : (
            <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                <Pie data={data} dataKey="total" nameKey="category" innerRadius={50} outerRadius={85}>
                    {data.map((c) => (
                    <Cell key={c.category} fill={COLORS[c.category]} />
                    ))}
                </Pie>
                <Tooltip formatter={(v) => formatRs(v)} />
                <Legend />
                </PieChart>
            </ResponsiveContainer>
            </div>
        )}
        </div>
    );
}