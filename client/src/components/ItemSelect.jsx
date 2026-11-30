import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getItems, createItem } from "../api/items";
import { CATEGORIES } from "../utils/constants";
import { getErrorMessage } from "../utils/getErrorMessage";

const inputClass =
    "w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500";

// fallback = the item of an expense being edited (it may be archived)
export default function ItemSelect({ value, onChange, fallback }) {
    const queryClient = useQueryClient();
    const { data: items = [], isLoading } = useQuery({ queryKey: ["items"], queryFn: getItems });

    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [category, setCategory] = useState("Other");
    const [adding, setAdding] = useState(false);
    const [addError, setAddError] = useState("");
    const boxRef = useRef(null);

    const selected = items.find((i) => i._id === value) ?? (fallback?._id === value ? fallback : null);

    const typed = query.trim().replace(/\s+/g, " ");
    const key = typed.toLowerCase();
    const filtered = key ? items.filter((i) => i.nameKey.includes(key)) : items;
    const exactMatch = items.some((i) => i.nameKey === key);

    // close the list when clicking outside
    useEffect(() => {
        const handler = (e) => {
        if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const pick = (item) => {
        onChange(item._id);
        setQuery("");
        setOpen(false);
    };

    const addNew = async () => {
        if (!typed || typed.length > 60) {
        setAddError("Enter an item name between 1 and 60 characters.");
        return;
        }
        setAdding(true);
        setAddError("");
        try {
        const item = await createItem({ name: typed, category });
        // put it in the list now, then select it
        queryClient.setQueryData(["items"], (old = []) =>
            old.some((i) => i._id === item._id)
            ? old
            : [...old, item].sort((a, b) => a.nameKey.localeCompare(b.nameKey))
        );
        queryClient.invalidateQueries({ queryKey: ["items"] });
        pick(item);
        } catch (error) {
        setAddError(getErrorMessage(error));
        } finally {
        setAdding(false);
        }
    };

    return (
        <div ref={boxRef} className="relative">
        <input
            type="text"
            className={inputClass}
            placeholder={isLoading ? "Loading items..." : "Search or add an item"}
            aria-label="Search or add an item"
            aria-expanded={open}
            aria-invalid={Boolean(addError)}
            value={open ? query : selected?.name ?? ""}
            onFocus={() => {
            setOpen(true);
            setQuery("");
            }}
            onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            }}
            autoComplete="off"
        />

        {open && (
            <div className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg">
            {filtered.map((item) => (
                <button
                type="button"
                key={item._id}
                onClick={() => pick(item)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50"
                >
                <span>{item.name}</span>
                <span className="text-xs text-slate-400">{item.category}</span>
                </button>
            ))}

            {filtered.length === 0 && !typed && (
                <p className="px-3 py-2 text-sm text-slate-400">No items yet. Type a name to add one.</p>
            )}

            {typed && !exactMatch && (
                <div className="border-t border-slate-100 p-3">
                <p className="mb-2 text-sm text-slate-700">
                    Add new item: <span className="font-medium">{typed}</span>
                </p>
                <div className="flex gap-2">
                    <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                    >
                    {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                    ))}
                    </select>
                    <button
                    type="button"
                    onClick={addNew}
                    disabled={adding}
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                    {adding ? "Adding..." : "Add"}
                    </button>
                </div>
                {typed.length > 60 && (
                    <p className="mt-2 text-xs text-red-600">Item names can be at most 60 characters.</p>
                )}
                {addError && <p className="mt-2 text-xs text-red-600">{addError}</p>}
                </div>
            )}
            </div>
        )}
        </div>
    );
}
