import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { deleteExpense, exportCsv, getExpenses } from "../api/expenses";
import { getItems } from "../api/items";
import { getSummary } from "../api/totals";
import ExpenseTable from "../components/ExpenseTable";
import ExpenseForm from "../components/ExpenseForm";
import FilterBar from "../components/FilterBar";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import { formatRs } from "../utils/money";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useToast } from "../context/ToastContext";

const EMPTY = { userId: "", itemId: "", category: "", from: "", to: "", search: "", page: 1, limit: 20 };

export default function Expenses() {
    const queryClient = useQueryClient();
    const [filters, setFilters] = useState(EMPTY);
    const [search, setSearch] = useState("");
    const [editing, setEditing] = useState(null);
    const [actionError, setActionError] = useState("");
    const [exporting, setExporting] = useState(false);
    const toast = useToast();

    // wait until the user stops typing before searching
    useEffect(() => {
        const t = setTimeout(() => {
        setFilters((f) => (f.search === search ? f : { ...f, search, page: 1 }));
        }, 400);
        return () => clearTimeout(t);
    }, [search]);

    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["expenses", filters],
        queryFn: () => getExpenses(filters),
        placeholderData: keepPreviousData,
    });
    const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: getItems });
    const { data: summary } = useQuery({ queryKey: ["summary"], queryFn: getSummary });

    // after deleting the last row of a page, go back one page
    useEffect(() => {
        if (data && data.expenses.length === 0 && filters.page > 1) {
        setFilters((f) => ({ ...f, page: f.page - 1 }));
        }
    }, [data, filters.page]);

    const remove = useMutation({
        mutationFn: deleteExpense,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["expenses"] });
            queryClient.invalidateQueries({ queryKey: ["summary"] });
            toast.success("Expense deleted");
        },
        onError: (err) => setActionError(getErrorMessage(err)),
    });

    const updateFilters = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));

    const clearFilters = () => {
        setSearch("");
        setFilters(EMPTY);
    };

    const handleDelete = (expense) => {
        if (window.confirm(`Delete ${expense.item?.name} (${formatRs(expense.amount)})?`)) {
        setActionError("");
        remove.mutate(expense._id);
        }
    };

    const handleExport = async () => {
        setActionError("");
        setExporting(true);
        try {
        const { page, limit, ...rest } = filters; // eslint-disable-line no-unused-vars
        await exportCsv(rest);
        } catch (err) {
        setActionError(getErrorMessage(err));
        } finally {
        setExporting(false);
        }
    };

    return (
        <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-semibold text-slate-900">Expenses</h1>
            <div className="flex gap-2">
            <button
                onClick={handleExport}
                disabled={exporting}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
                {exporting ? "Exporting..." : "Export CSV"}
            </button>
            <Link
                to="/add"
                className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
                Add expense
            </Link>
            </div>
        </div>

        <FilterBar
            filters={filters}
            search={search}
            onSearch={setSearch}
            onChange={updateFilters}
            onClear={clearFilters}
            users={summary?.perUser ?? []}
            items={items}
        />

        {actionError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>
        )}

        {isLoading && <Spinner />}

        {isError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {getErrorMessage(error)}
            </p>
        )}

        {data && (
            <>
            <ExpenseTable
                expenses={data.expenses}
                onEdit={setEditing}
                onDelete={handleDelete}
                busy={remove.isPending}
            />
            <Pagination
                pagination={data.pagination}
                onPage={(page) => setFilters((f) => ({ ...f, page }))}
            />
            </>
        )}

        {editing && (
            <Modal title="Edit expense" onClose={() => setEditing(null)}>
            <ExpenseForm expense={editing} onDone={() => setEditing(null)} />
            </Modal>
        )}
        </div>
    );
}