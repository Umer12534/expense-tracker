import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { createExpense, updateExpense } from "../api/expenses";
import { todayString } from "../utils/date";
import { getErrorMessage } from "../utils/getErrorMessage";
import ItemSelect from "./ItemSelect";

const schema = z.object({
    amount: z
        .string()
        .trim()
        .regex(/^\d{1,7}(\.\d{1,2})?$/, "Enter a valid amount (max 2 decimals)")
        .refine((s) => Number(s) > 0, "Amount must be greater than 0"),
    itemId: z.string().min(1, "Choose an item"),
    expenseDate: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")
        .refine((d) => d <= todayString(), "Date cannot be in the future"),
    note: z.string().trim().max(200, "At most 200 characters"),
});

const inputClass =
    "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500";

export default function ExpenseForm({ expense = null, onDone }) {
    const isEdit = Boolean(expense);
    const queryClient = useQueryClient();
    const [serverError, setServerError] = useState("");
    const [saved, setSaved] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
        amount: expense ? (expense.amountPaisa / 100).toFixed(2) : "",
        itemId: expense?.item?._id ?? "",
        expenseDate: expense?.date ?? todayString(),
        note: expense?.note ?? "",
        },
    });

    const mutation = useMutation({
        mutationFn: (values) =>
        isEdit
            ? updateExpense({ id: expense._id, ...values })
            : createExpense({ ...values, note: values.note || undefined }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["expenses"] });
            queryClient.invalidateQueries({ queryKey: ["summary"] });
            queryClient.invalidateQueries({ queryKey: ["totals"] });
            if (isEdit) {
                onDone?.();
            } else {
                reset({ amount: "", itemId: "", expenseDate: todayString(), note: "" });
                setSaved(true);
            }
        },
        onError: (error) => setServerError(getErrorMessage(error)),
    });

    const onSubmit = (values) => {
        setServerError("");
        setSaved(false);
        mutation.mutate(values);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
        )}
        {saved && (
            <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            Expense saved.
            </p>
        )}

        <div>
            <label className="mb-1 block text-sm text-slate-600" htmlFor="amount">
            Amount (Rs.)
            </label>
            <input
            id="amount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            className={inputClass}
            {...register("amount")}
            />
            {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount.message}</p>}
        </div>

        <div>
            <label className="mb-1 block text-sm text-slate-600">Item</label>
            <Controller
            name="itemId"
            control={control}
            render={({ field }) => (
                <ItemSelect value={field.value} onChange={field.onChange} fallback={expense?.item} />
            )}
            />
            {errors.itemId && <p className="mt-1 text-xs text-red-600">{errors.itemId.message}</p>}
        </div>

        <div>
            <label className="mb-1 block text-sm text-slate-600" htmlFor="expenseDate">
            Date
            </label>
            <input
            id="expenseDate"
            type="date"
            max={todayString()}
            className={inputClass}
            {...register("expenseDate")}
            />
            {errors.expenseDate && (
            <p className="mt-1 text-xs text-red-600">{errors.expenseDate.message}</p>
            )}
        </div>

        <div>
            <label className="mb-1 block text-sm text-slate-600" htmlFor="note">
            Note (optional)
            </label>
            <input id="note" type="text" className={inputClass} {...register("note")} />
            {errors.note && <p className="mt-1 text-xs text-red-600">{errors.note.message}</p>}
        </div>

        <div className="flex gap-2">
            <button
            type="submit"
            disabled={mutation.isPending}
            className="flex-1 rounded-md bg-slate-900 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
            {mutation.isPending ? "Saving..." : isEdit ? "Save changes" : "Add expense"}
            </button>
            {isEdit && (
            <button
                type="button"
                onClick={onDone}
                className="rounded-md border border-slate-300 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50"
            >
                Cancel
            </button>
            )}
        </div>
        </form>
    );
}