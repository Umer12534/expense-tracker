import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

export default function PublicRoute() {
    const { user, initializing } = useAuth();

    if (initializing) return <Spinner full />;
    if (user) return <Navigate to="/" replace />;

    return <Outlet />;
}