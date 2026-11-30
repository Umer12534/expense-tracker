export default function Pagination({ pagination, onPage }) {
    const { page, totalPages, total } = pagination;
    if (total === 0) return null;

    const btn =
        "rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-40";

    return (
        <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
            Page {page} of {totalPages} · {total} {total === 1 ? "entry" : "entries"}
        </p>
        <div className="flex gap-2">
            <button type="button" className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
            Previous
            </button>
            <button type="button" className={btn} disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
            Next
            </button>
        </div>
        </div>
    );
}
