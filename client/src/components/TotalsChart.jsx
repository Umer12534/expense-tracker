import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatRs } from "../utils/money";
import { formatMonth, formatShort } from "../utils/date";

const compact = new Intl.NumberFormat("en", { notation: "compact" });

export default function TotalsChart({ buckets, unit, height = 280 }) {
    const data = buckets.map((b) => ({
        label: unit === "monthly" ? formatMonth(b.start) : formatShort(b.start),
        total: b.total,
    }));

    return (
        <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" fontSize={12} interval="preserveStartEnd" minTickGap={20} />
            <YAxis fontSize={12} width={48} tickFormatter={(v) => compact.format(v)} />
            <Tooltip formatter={(v) => [formatRs(v), "Total"]} />
            <Bar dataKey="total" fill="#0f172a" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
        </div>
    );
}