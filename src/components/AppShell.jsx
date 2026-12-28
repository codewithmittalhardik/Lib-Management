import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    Activity,
    BookMarked,
    BookOpen,
    ChevronRight,
    KeyRound,
    LayoutDashboard,
    Library,
    LogOut,
    Menu,
    Repeat,
    Search,
    User,
    Users,
    X,
} from "lucide-react";
import api from "../services/api";
import { logout } from "../services/auth";
import { extractProfileIdentity, resolveMediaUrl } from "../utils/format";
import "../styles/AppShell.css";

const TODAY_LABEL = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
});

function AppShell() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [quickSearch, setQuickSearch] = useState("");
    const [profileInfo, setProfileInfo] = useState({
        username: "",
        image: "",
    });
    const [imgFailed, setImgFailed] = useState(false);
    const footerRef = useRef(null);
    const navigate = useNavigate();
    const isStaff = localStorage.getItem("is_staff") === "true";

    useEffect(() => {
        let active = true;

        const fetchProfile = async () => {
            try {
                const res = await api.get("users/profile/");
                if (!active) return;
                const identity = extractProfileIdentity(res.data);
                setProfileInfo({
                    username: identity.displayName,
                    image: resolveMediaUrl(res.data?.image),
                });
                setImgFailed(false);
            } catch {
                // Keep default fallback when profile isn't available
            }
        };

        fetchProfile();

        const handleProfileUpdated = (e) => {
            const detail = e.detail || {};
            setProfileInfo((prev) => ({
                username: detail.username || prev.username,
                image: resolveMediaUrl(detail.image),
            }));
            setImgFailed(false);
        };

        window.addEventListener("profile-updated", handleProfileUpdated);
        return () => {
            active = false;
            window.removeEventListener("profile-updated", handleProfileUpdated);
        };
    }, []);

    useEffect(() => {
        if (!accountMenuOpen) return;

        const handleOutside = (e) => {
            if (footerRef.current && !footerRef.current.contains(e.target)) {
                setAccountMenuOpen(false);
            }
        };

        const handleEsc = (e) => {
            if (e.key === "Escape") {
                setAccountMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [accountMenuOpen]);

    const handleLogout = async () => {
        setAccountMenuOpen(false);
        await logout();
    };

    const handleQuickSearch = (e) => {
        e.preventDefault();
        const trimmed = quickSearch.trim();
        if (trimmed) {
            navigate(`/books?search=${encodeURIComponent(trimmed)}`);
        } else {
            navigate("/books");
        }
    };

    const closeMobile = () => {
        setMobileOpen(false);
        setAccountMenuOpen(false);
    };

    const workspaceLinks = [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/books", label: "Catalog", icon: BookOpen },
        { to: "/borrow", label: "Borrow", icon: Repeat },
    ];

    const adminLinks = [
        { to: "/admin", label: "Reports", icon: Activity, end: true },
        { to: "/admin/users", label: "Members", icon: Users },
        { to: "/admin/books", label: "Inventory", icon: BookMarked },
        { to: "/admin/borrow", label: "Borrow Records", icon: Library },
    ];

    const avatarSrc = !imgFailed && profileInfo.image ? profileInfo.image : "";
    const displayName =
        profileInfo.username || (isStaff ? "Staff Account" : "Student");
    const firstLetter = displayName.slice(0, 1).toUpperCase();

    return (
        <div className="app-shell">
            <header className="mobile-topbar">
                <Link to="/dashboard" className="brand-lockup">
                    <span className="brand-mark" aria-hidden="true">
                        <Library size={16} strokeWidth={1.75} />
                    </span>
                    <span className="brand-name">Library Management</span>
                </Link>

                <div className="mobile-topbar-actions">
                    <button
                        type="button"
                        className="topbar-icon-btn"
                        onClick={() => setMobileOpen((v) => !v)}
                        aria-label="Toggle navigation"
                    >
                        {mobileOpen ? (
                            <X size={16} strokeWidth={1.75} />
                        ) : (
                            <Menu size={16} strokeWidth={1.75} />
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
                    <Link to="/dashboard" className="brand-lockup" onClick={closeMobile}>
                        <span className="brand-mark" aria-hidden="true">
                            <Library size={16} strokeWidth={1.75} />
                        </span>
                        <span className="brand-name">Library Management</span>
                    </Link>
                </div>

                <nav className="sidebar-nav" aria-label="Primary navigation">
                    <div className="nav-group">
                        {workspaceLinks.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `nav-item ${isActive ? "is-active" : ""}`
                                }
                            >
                                <span className="nav-item-main">
                                    <Icon size={16} strokeWidth={1.75} />
                                    <span>{label}</span>
                                </span>
                            </NavLink>
                        ))}
                    </div>

                    {isStaff && (
                        <div className="nav-group">
                            <span className="nav-group-label">Staff console</span>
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
                                    <span className="nav-item-main">
                                        <Icon size={16} strokeWidth={1.75} />
                                        <span>{label}</span>
                                    </span>
                                </NavLink>
                            ))}
                        </div>
                    )}
                </nav>

                <div className="sidebar-footer" ref={footerRef}>
                    {accountMenuOpen && (
                        <div className="account-popover" role="menu">
                            <Link
                                to="/profile"
                                className="account-popover-item"
                                role="menuitem"
                                onClick={closeMobile}
                            >
                                <User size={15} strokeWidth={1.75} />
                                <span>Profile</span>
                            </Link>
                            <Link
                                to="/change-password"
                                className="account-popover-item"
                                role="menuitem"
                                onClick={closeMobile}
                            >
                                <KeyRound size={15} strokeWidth={1.75} />
                                <span>Change password</span>
                            </Link>
                            <div className="account-popover-divider" />
                            <button
                                type="button"
                                className="account-popover-item is-danger"
                                role="menuitem"
                                onClick={handleLogout}
                            >
                                <LogOut size={15} strokeWidth={1.75} />
                                <span>Sign out</span>
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        className={`sidebar-user-card ${accountMenuOpen ? "is-open" : ""}`}
                        onClick={() => setAccountMenuOpen((v) => !v)}
                        aria-expanded={accountMenuOpen}
                        aria-haspopup="menu"
                    >
                        <span className="sidebar-user-left">
                            <span className="sidebar-avatar">
                                {avatarSrc ? (
                                    <img
                                        src={avatarSrc}
                                        alt={displayName}
                                        className="sidebar-avatar-img"
                                        onError={() => setImgFailed(true)}
                                    />
                                ) : (
                                    firstLetter
                                )}
                            </span>
                            <span style={{ minWidth: 0, textAlign: "left" }}>
                                <span className="sidebar-user-name">{displayName}</span>
                                <span className="sidebar-user-role">
                                    {isStaff ? "Head Librarian" : "Student"}
                                </span>
                            </span>
                        </span>

                        <ChevronRight
                            size={15}
                            strokeWidth={1.75}
                            className={`sidebar-user-chevron ${
                                accountMenuOpen ? "is-rotated" : ""
                            }`}
                        />
                    </button>
                </div>
            </aside>

            <main className="app-main">
                <div className="workspace-topbar">
                    <form
                        className="workspace-search-form input-with-icon"
                        onSubmit={handleQuickSearch}
                    >
                        <Search size={15} strokeWidth={1.75} />
                        <input
                            className="workspace-search-input"
                            type="text"
                            placeholder="Search books, authors..."
                            value={quickSearch}
                            onChange={(e) => setQuickSearch(e.target.value)}
                        />
                    </form>

                    <div className="workspace-topbar-meta">
                        <span className="date-pill">
                            <span className="date-pill-dot" aria-hidden="true" />
                            <span>{TODAY_LABEL}</span>
                        </span>

                        <Link
                            to="/profile"
                            className="topbar-icon-btn"
                            aria-label="Profile"
                            title="Profile"
                        >
                            {avatarSrc ? (
                                <img
                                    src={avatarSrc}
                                    alt={displayName}
                                    className="topbar-avatar-img"
                                    onError={() => setImgFailed(true)}
                                />
                            ) : (
                                <span className="topbar-avatar-letter">
                                    {firstLetter}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>

                <Outlet />
            </main>
        </div>
    );
}

export default AppShell;
