import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Landing from "./pages/Landing";
import Register from "./pages/Register";
import Books from "./pages/Books";
import Dashboard from "./pages/Dashboard";
import Borrow from "./pages/Borrow";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import OAuthCallback from "./pages/OAuthCallback";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminUserDetails from "./pages/AdminUserDetails";
import AdminBooks from "./pages/AdminBooks";
import AdminBorrow from "./pages/AdminBorrow";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AppShell from "./components/AppShell";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route
                    path="/accounts/google/login/callback"
                    element={<OAuthCallback provider="google" />}
                />
                <Route
                    path="/accounts/github/login/callback"
                    element={<OAuthCallback provider="github" />}
                />

                {/* Protected Routes with Sidebar Shell */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<AppShell />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/books" element={<Books />} />
                        <Route path="/borrow" element={<Borrow />} />
                        <Route path="/profile" element={<Profile />} />
                        <Route path="/change-password" element={<ChangePassword />} />

                        {/* Admin Only Routes */}
                        <Route element={<AdminRoute />}>
                            <Route path="/admin" element={<AdminDashboard />} />
                            <Route path="/admin/users" element={<AdminUsers />} />
                            <Route path="/admin/users/:id" element={<AdminUserDetails />} />
                            <Route path="/admin/books" element={<AdminBooks />} />
                            <Route path="/admin/borrow" element={<AdminBorrow />} />
                        </Route>
                    </Route>
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default App;
