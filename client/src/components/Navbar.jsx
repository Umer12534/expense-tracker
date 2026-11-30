import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-1.5 text-sm font-medium ${
        isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
    }`;

export default function Navbar() {
    const { user, logout, isAdmin } = useAuth();

    return (
        <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-900">Expense Tracker</span>
            {!user.mustChangePassword && (
                <nav className="flex gap-1">
                <NavLink to="/" end className={linkClass}>
                    Dashboard
                </NavLink>
                <NavLink to="/add" className={linkClass}>
                    Add
                </NavLink>
                <NavLink to="/expenses" className={linkClass}>
                    Expenses
                </NavLink>
                <NavLink to="/reports" className={linkClass}>
                    Reports
                </NavLink>
                {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                    Admin
                </NavLink>
                )}
                <NavLink to="/change-password" className={linkClass}>
                    Password
                </NavLink>
                </nav>
            )}
            </div>

            <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600">
                {user.name}
                {user.role === "admin" && (
                <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                    Admin
                </span>
                )}
            </span>
            <button
                onClick={logout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
            >
                Log out
            </button>
            </div>
        </div>
        </header>
    );
}