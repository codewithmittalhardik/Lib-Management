import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
    Activity,
    BookOpen,
    BookMarked,
    KeyRound,
    LayoutDashboard,
    Library,
    LogOut,
    Menu,
    Moon,
    Repeat,
    Sun,
    User,
    Users,
    X,
} from "lucide-react";
import { logout } from "../services/auth";
import { useTheme } from "../utils/theme";
import "../styles/AppShell.css";

function AppShell() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();
    const isStaff = localStorage.getItem("is_staff") === "true";

    const handleLogout = async () => {
        await logout();
    };

    const closeMobile = () => setMobileOpen(false);

    const workspaceLinks = [
        { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { to: "/books", label: "Catalog", icon: BookOpen },
        { to: "/borrow", label: "Circulation", icon: Repeat },
    ];

    const adminLinks = [
        { to: "/admin", label: "Telemetry", icon: Activity, end: true },
        { to: "/admin/users", label: "Users", icon: Users },
        { to: "/admin/books", label: "Inventory", icon: BookMarked },
        { to: "/admin/borrow", label: "Loan ledger", icon: Library },
    ];

    const accountLinks = [
        { to: "/profile", label: "Profile", icon: User },
        { to: "/change-password", label: "Security", icon: KeyRound },
    ];

    return (
        <div className="app-shell">
            <header className="mobile-topbar">
                <div className="brand-lockup">
                    <span className="brand-mark" aria-hidden="true">
                        <Library size={16} strokeWidth={1.5} />
                    </span>
                    <span className="brand-name">Folio</span>
                </div>

                <div className="mobile-topbar-actions">
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={toggleTheme}
                        aria-label={
                            theme === "dark"
                                ? "Switch to light mode"
                                : "Switch to dark mode"
                        }
                    >
                        {theme === "dark" ? (
                            <Sun size={16} strokeWidth={1.5} />
                        ) : (
                            <Moon size={16} strokeWidth={1.5} />
                        )}
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setMobileOpen((v) => !v)}
                        aria-label="Toggle navigation"
                    >
                        {mobileOpen ? (
                            <X size={16} strokeWidth={1.5} />
                        ) : (
                            <Menu size={16} strokeWidth={1.5} />
                        )}
                    </button>
                </div>
            </header>

            {mobileOpen && (
                <div
                    className="sidebar-backdrop"
                    onClick={closeMobile}
                    aria-hidden="true"
                />
            )}

            <aside className={`sidebar ${mobileOpen ? "is-open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="brand-lockup">
                        <span className="brand-mark" aria-hidden="true">
                            <Library size={16} strokeWidth={1.5} />
                        </span>
                        <span className="brand-name">Folio</span>
                    </div>
                    <span className="kbd">{isStaff ? "Admin" : "Member"}</span>
                </div>

                <nav className="sidebar-nav" aria-label="Primary navigation">
                    <div className="nav-group">
                        <span className="nav-group-label">Workspace</span>
                        {workspaceLinks.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `nav-item ${isActive ? "is-active" : ""}`
                                }
                            >
                                <Icon size={16} strokeWidth={1.5} />
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </div>

                    {isStaff && (
                        <div className="nav-group">
                            <span className="nav-group-label">Admin console</span>
                            {adminLinks.map(({ to, label, icon: Icon, end }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    end={end}
                                    onClick={closeMobile}
                                    className={({ isActive }) =>
                                        `nav-item ${isActive ? "is-active" : ""}`
                                    }
                                >
                                    <Icon size={16} strokeWidth={1.5} />
                                    <span>{label}</span>
                                </NavLink>
                            ))}
                        </div>
                    )}

                    <div className="nav-group">
                        <span className="nav-group-label">Account</span>
                        {accountLinks.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `nav-item ${isActive ? "is-active" : ""}`
                                }
                            >
                                <Icon size={16} strokeWidth={1.5} />
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <button
                        type="button"
                        className="nav-item nav-button"
                        onClick={toggleTheme}
                    >
                        {theme === "dark" ? (
                            <Sun size={16} strokeWidth={1.5} />
                        ) : (
                            <Moon size={16} strokeWidth={1.5} />
                        )}
                        <span>{theme === "dark" ? "Light theme" : "Dark theme"}</span>
                    </button>

                    <button
                        type="button"
                        className="nav-item nav-button nav-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={16} strokeWidth={1.5} />
                        <span>Sign out</span>
                    </button>
                </div>
            </aside>

            <main className="app-main">
                <Outlet />
            </main>
        </div>
    );
}

export default AppShell;
