import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// the server also blocks non-admins; this only hides the page
export default function AdminRoute() {
    const { isAdmin } = useAuth();
    return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}