import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

export default function ProtectedRoute() {
    const { user, initializing } = useAuth();
    const location = useLocation();

    if (initializing) return <Spinner full />;
    if (!user) return <Navigate to="/login" replace />;

    // new users and reset users must set their own password first
    if (user.mustChangePassword && location.pathname !== "/change-password") {
        return <Navigate to="/change-password" replace />;
    }

    return <Outlet />;
}