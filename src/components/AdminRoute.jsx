import { Navigate, Outlet } from "react-router-dom";

function AdminRoute() {
    const isStaff = localStorage.getItem("is_staff") === "true";

    if (!isStaff) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;