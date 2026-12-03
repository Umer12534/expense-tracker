import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  List,
  BarChart3,
  ShieldCheck,
  KeyRound,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "border-emerald-600 text-emerald-700"
      : "border-transparent text-slate-600 hover:text-emerald-700"
  }`;

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/add", label: "Add", icon: PlusCircle },
    { to: "/expenses", label: "Expenses", icon: List },
    { to: "/reports", label: "Reports", icon: BarChart3 },
    ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: ShieldCheck }] : []),
    { to: "/change-password", label: "Password", icon: KeyRound },
  ];

  const showLinks = !user.mustChangePassword;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4">
          <Logo size={34} />
          {showLinks && (
            <nav className="hidden gap-2 md:flex">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={linkClass}>
                  <Icon size={15} /> {label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="hidden items-center gap-2 sm:flex">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
              {user.name?.[0]?.toUpperCase()}
            </span>
            <span className="text-slate-700">{user.name}</span>
            {user.role === "admin" && (
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800">
                Admin
              </span>
            )}
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:bg-slate-50 active:scale-95"
          >
            <LogOut size={15} />{" "}
            <span className="hidden sm:inline">Log out</span>
          </button>
          {showLinks && (
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              className="rounded-lg border border-slate-300 p-1.5 text-slate-700 md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {showLinks && open && (
        <nav className="flex flex-col gap-1 border-t border-slate-100 px-4 py-3 md:hidden">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
