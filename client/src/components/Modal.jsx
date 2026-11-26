import { useEffect } from "react";

export default function Modal({ title, onClose, children }) {
    useEffect(() => {
        const handler = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [onClose]);

    return (
        <div
        className="fixed inset-0 z-30 flex items-start justify-center overflow-auto bg-black/40 p-4"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
        <div className="mt-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">{title}</h2>
            {children}
        </div>
        </div>
    );
}