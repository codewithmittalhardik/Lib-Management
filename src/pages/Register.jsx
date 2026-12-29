import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    Clock,
    Eye,
    EyeOff,
    IdCard,
    Library,
    Lock,
    Mail,
    User,
} from "lucide-react";
import api from "../services/api";
import SocialAuthButtons from "../components/SocialAuthButtons";
import { formatApiError } from "../utils/format";
import "../styles/AuthPages.css";

function getPasswordStrength(password) {
    if (!password) return { score: 0, label: "", cls: "" };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { score: 1, label: "Weak", cls: "is-weak" };
    if (score === 2) return { score: 2, label: "Fair", cls: "is-fair" };
    if (score === 3) return { score: 3, label: "Good", cls: "is-good" };
    return { score: 4, label: "Strong", cls: "is-strong" };
}

function Register() {
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        confirm_password: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const strength = useMemo(
        () => getPasswordStrength(form.password),
        [form.password]
    );

    const hasConfirm = form.confirm_password.length > 0;
    const passwordsMatch =
        hasConfirm && form.password === form.confirm_password;

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (form.password !== form.confirm_password) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await api.post("users/register/", {
                username: form.username,
                email: form.email,
                password: form.password,
            });

            setSuccess("Account created. Redirecting to sign in");
            setTimeout(() => {
                navigate("/login");
            }, 900);
        } catch (err) {
            if (err.response?.data) {
                setError(formatApiError(err, "Unable to create account"));
            } else {
                setError("Unable to connect to server");
            }
        } finally {
            setLoading(false);
        }
    };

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
                    <aside className="auth-showcase" aria-label="Student membership benefits">
                        <div>
                            <span className="showcase-badge">Student Registration</span>
                            <h2 className="showcase-title">
                                Start borrowing books in under a minute.
                            </h2>
                            <p className="showcase-desc">
                                Create your student account to explore the full book catalog,
                                track due dates, and get your unique Student ID.
                            </p>
                        </div>

                        <div className="showcase-feature-list">
                            <div className="showcase-feature-item">
                                <span className="showcase-feature-icon" aria-hidden="true">
                                    <BookOpen size={16} strokeWidth={1.75} />
                                </span>
                                <div>
                                    <div className="showcase-feature-title">
                                        Browse All Titles
                                    </div>
                                    <div className="showcase-feature-sub">
                                        View descriptions, cover art, and live availability
                                    </div>
                                </div>
                            </div>

                            <div className="showcase-feature-item">
                                <span className="showcase-feature-icon" aria-hidden="true">
                                    <Clock size={16} strokeWidth={1.75} />
                                </span>
                                <div>
                                    <div className="showcase-feature-title">
                                        10-Day Standard Borrows
                                    </div>
                                    <div className="showcase-feature-sub">
                                        Borrow available titles with automatic due dates
                                    </div>
                                </div>
                            </div>

                            <div className="showcase-feature-item">
                                <span className="showcase-feature-icon" aria-hidden="true">
                                    <IdCard size={16} strokeWidth={1.75} />
                                </span>
                                <div>
                                    <div className="showcase-feature-title">
                                        Digital Student Card
                                    </div>
                                    <div className="showcase-feature-sub">
                                        Your username, email, photo, and Student ID in one place
                                    </div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    <section className="auth-card">
                        <div className="auth-mode-switch" role="navigation" aria-label="Authentication mode">
                            <Link to="/login" className="auth-mode-link">
                                Sign in
                            </Link>
                            <Link to="/register" className="auth-mode-link is-active">
                                Create account
                            </Link>
                        </div>

                        <div className="auth-header">
                            <h1 className="auth-title">Create your account</h1>
                            <p className="auth-subtitle">
                                Register for student catalog and borrowing access
                            </p>
                        </div>

                        <form className="auth-form" onSubmit={handleRegister}>
                            <div className="field">
                                <label className="field-label" htmlFor="reg-username">
                                    Username
                                </label>
                                <div className="auth-input-wrap">
                                    <User
                                        size={15}
                                        strokeWidth={1.75}
                                        className="auth-input-icon"
                                    />
                                    <input
                                        id="reg-username"
                                        className="input"
                                        type="text"
                                        name="username"
                                        value={form.username}
                                        onChange={handleChange}
                                        placeholder="Choose a username"
                                        autoComplete="username"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <label className="field-label" htmlFor="reg-email">
                                    Email ID
                                </label>
                                <div className="auth-input-wrap">
                                    <Mail
                                        size={15}
                                        strokeWidth={1.75}
                                        className="auth-input-icon"
                                    />
                                    <input
                                        id="reg-email"
                                        className="input"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="name@domain.com"
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="field">
                                <label className="field-label" htmlFor="reg-password">
                                    Password
                                </label>
                                <div className="auth-input-wrap has-toggle">
                                    <Lock
                                        size={15}
                                        strokeWidth={1.75}
                                        className="auth-input-icon"
                                    />
                                    <input
                                        id="reg-password"
                                        className="input"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Create a password"
                                        autoComplete="new-password"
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

                                {form.password && (
                                    <div className="strength-meter" aria-live="polite">
                                        <div className="strength-bars">
                                            {[1, 2, 3, 4].map((step) => (
                                                <span
                                                    key={step}
                                                    className={`strength-bar ${
                                                        step <= strength.score
                                                            ? strength.cls
                                                            : ""
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                        <div className="strength-label">
                                            <span>Password strength</span>
                                            <span>{strength.label}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="field">
                                <label className="field-label" htmlFor="reg-confirm">
                                    Confirm password
                                </label>
                                <div className="auth-input-wrap has-toggle">
                                    <Lock
                                        size={15}
                                        strokeWidth={1.75}
                                        className="auth-input-icon"
                                    />
                                    <input
                                        id="reg-confirm"
                                        className="input"
                                        type={showConfirm ? "text" : "password"}
                                        name="confirm_password"
                                        value={form.confirm_password}
                                        onChange={handleChange}
                                        placeholder="Re-enter password"
                                        autoComplete="new-password"
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="auth-eye-btn"
                                        onClick={() => setShowConfirm((v) => !v)}
                                        aria-label={
                                            showConfirm ? "Hide password" : "Show password"
                                        }
                                    >
                                        {showConfirm ? (
                                            <EyeOff size={15} strokeWidth={1.75} />
                                        ) : (
                                            <Eye size={15} strokeWidth={1.75} />
                                        )}
                                    </button>
                                </div>

                                {hasConfirm && (
                                    <span
                                        className={`match-hint ${
                                            passwordsMatch ? "is-ok" : "is-bad"
                                        }`}
                                    >
                                        {passwordsMatch ? (
                                            <CheckCircle2 size={12} strokeWidth={2} />
                                        ) : (
                                            <AlertCircle size={12} strokeWidth={2} />
                                        )}
                                        <span>
                                            {passwordsMatch
                                                ? "Passwords match"
                                                : "Passwords do not match"}
                                        </span>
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

                            {success && (
                                <div className="banner banner-success" style={{ marginBottom: 0 }}>
                                    <span className="banner-content">
                                        <CheckCircle2 size={16} strokeWidth={1.75} />
                                        {success}
                                    </span>
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn btn-primary auth-submit"
                                disabled={loading}
                            >
                                <span>
                                    {loading ? "Creating account..." : "Create account"}
                                </span>
                                {!loading && <ArrowRight size={15} strokeWidth={2} />}
                            </button>
                        </form>

                        <SocialAuthButtons onError={setError} disabled={loading} />

                        <div className="auth-links">
                            <span>
                                Already have an account? <Link to="/login">Sign in</Link>
                            </span>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Register;
