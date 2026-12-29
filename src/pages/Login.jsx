import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    Clock,
    Eye,
    EyeOff,
    IdCard,
    Library,
    Lock,
    Search,
    ShieldCheck,
    User,
    Users,
} from "lucide-react";
import api from "../services/api";
import { saveAuthSession } from "../services/auth";
import SocialAuthButtons from "../components/SocialAuthButtons";
import "../styles/AuthPages.css";

const SHOWCASE_MODES = {
    student: {
        badge: "Student Portal",
        title: "Browse, borrow, and track every book in one place.",
        desc: "Search the catalog, check real-time availability, and manage your 10-day borrows with your digital student card.",
        items: [
            {
                icon: Search,
                title: "Instant Catalog Search",
                sub: "Filter books by title, author, and availability",
            },
            {
                icon: Clock,
                title: "10-Day Borrowing Window",
                sub: "Automatic due-date tracking and one-click returns",
            },
            {
                icon: IdCard,
                title: "Student Library ID",
                sub: "Personal profile with photo and unique student ID",
            },
        ],
    },
    staff: {
        badge: "Librarian Console",
        title: "Manage inventory, members, and circulation effortlessly.",
        desc: "Upload book covers, inspect member history, and monitor real-time borrowing activity from one workspace.",
        items: [
            {
                icon: BookOpen,
                title: "Inventory & Cover Uploads",
                sub: "Add titles, pricing, and cover artwork in seconds",
            },
            {
                icon: Users,
                title: "Member Governance",
                sub: "Review student accounts, roles, and active records",
            },
            {
                icon: ShieldCheck,
                title: "Live Reports & Exports",
                sub: "Track activity charts and export CSV audit logs",
            },
        ],
    },
};

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const [showcaseTab, setShowcaseTab] = useState("student");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleCapsCheck = (e) => {
        if (typeof e.getModifierState === "function") {
            setCapsLock(e.getModifierState("CapsLock"));
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const res = await api.post("users/login/", {
                username,
                password,
            });

            saveAuthSession(res.data);

            navigate("/dashboard");
        } catch (err) {
            if (err.response) {
                setError("Invalid username or password");
            } else {
                setError("Unable to connect to the server");
            }
        } finally {
            setLoading(false);
        }
    };

    const activeShowcase = SHOWCASE_MODES[showcaseTab];

    return (
        <div className="auth-shell">
            <header className="auth-topbar">
                <Link to="/" className="brand-lockup">
                    <span className="brand-mark" aria-hidden="true">
                        <Library size={16} strokeWidth={1.75} />
                    </span>
                    <span className="brand-name">Library Management</span>
                </Link>

                <Link
                    to="/"
                    style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "var(--text-secondary)",
                        textDecoration: "none",
                    }}
                >
                    Back to home
                </Link>
            </header>

            <main className="auth-center">
                <div className="auth-split">
                    <aside className="auth-showcase" aria-label="Platform highlights">
                        <div>
                            <span className="showcase-badge">
                                {activeShowcase.badge}
                            </span>
                            <h2 className="showcase-title">{activeShowcase.title}</h2>
                            <p className="showcase-desc">{activeShowcase.desc}</p>
                        </div>

                        <div>
                            <div className="showcase-tabs" role="tablist">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={showcaseTab === "student"}
                                    className={`showcase-tab ${
                                        showcaseTab === "student" ? "is-active" : ""
                                    }`}
                                    onClick={() => setShowcaseTab("student")}
                                >
                                    For Students
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={showcaseTab === "staff"}
                                    className={`showcase-tab ${
                                        showcaseTab === "staff" ? "is-active" : ""
                                    }`}
                                    onClick={() => setShowcaseTab("staff")}
                                >
                                    For Librarians
                                </button>
                            </div>

                            <div className="showcase-feature-list">
                                {activeShowcase.items.map(
                                    ({ icon: Icon, title, sub }) => (
                                        <div className="showcase-feature-item" key={title}>
                                            <span
                                                className="showcase-feature-icon"
                                                aria-hidden="true"
                                            >
                                                <Icon size={16} strokeWidth={1.75} />
                                            </span>
                                            <div>
                                                <div className="showcase-feature-title">
                                                    {title}
                                                </div>
                                                <div className="showcase-feature-sub">
                                                    {sub}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </aside>

                    <section className="auth-card">
                        <div className="auth-mode-switch" role="navigation" aria-label="Authentication mode">
                            <Link to="/login" className="auth-mode-link is-active">
                                Sign in
                            </Link>
                            <Link to="/register" className="auth-mode-link">
                                Create account
                            </Link>
                        </div>

                        <div className="auth-header">
                            <h1 className="auth-title">Welcome back</h1>
                            <p className="auth-subtitle">
                                Sign in to access your library account
                            </p>
                        </div>

                        <form className="auth-form" onSubmit={handleLogin}>
                            <div className="field">
                                <label className="field-label" htmlFor="login-username">
                                    Username
                                </label>
                                <div className="auth-input-wrap">
                                    <User
                                        size={15}
                                        strokeWidth={1.75}
                                        className="auth-input-icon"
                                    />
                                    <input
                                        id="login-username"
                                        className="input"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="Enter your username"
                                        autoComplete="username"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <div className="auth-row">
                                    <label className="field-label" htmlFor="login-password">
                                        Password
                                    </label>
                                    <Link
                                        to="/forgot-password"
                                        style={{
                                            fontSize: "12px",
                                            color: "var(--accent-deep)",
                                            fontWeight: 500,
                                            textDecoration: "none",
                                        }}
                                    >
                                        Forgot password?
                                    </Link>
                                </div>
                                <div className="auth-input-wrap has-toggle">
                                    <Lock
                                        size={15}
                                        strokeWidth={1.75}
                                        className="auth-input-icon"
                                    />
                                    <input
                                        id="login-password"
                                        className="input"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        onKeyUp={handleCapsCheck}
                                        onKeyDown={handleCapsCheck}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-eye-btn"
                                        onClick={() => setShowPassword((v) => !v)}
                                        aria-label={
                                            showPassword ? "Hide password" : "Show password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff size={15} strokeWidth={1.75} />
                                        ) : (
                                            <Eye size={15} strokeWidth={1.75} />
                                        )}
                                    </button>
                                </div>

                                {capsLock && (
                                    <span className="caps-hint">
                                        <AlertCircle size={12} strokeWidth={2} />
                                        Caps Lock is on
                                    </span>
                                )}
                            </div>

                            {error && (
                                <div className="banner banner-error" style={{ marginBottom: 0 }}>
                                    <span className="banner-content">
                                        <AlertCircle size={16} strokeWidth={1.75} />
                                        {error}
                                    </span>
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn btn-primary auth-submit"
                                disabled={loading}
                            >
                                <span>{loading ? "Signing in..." : "Sign in"}</span>
                                {!loading && <ArrowRight size={15} strokeWidth={2} />}
                            </button>
                        </form>

                        <SocialAuthButtons onError={setError} disabled={loading} />

                        <div className="auth-links">
                            <span>
                                New to Library Management?{" "}
                                <Link to="/register">Create an account</Link>
                            </span>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Login;
