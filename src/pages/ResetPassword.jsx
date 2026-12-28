import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Library, Moon, Sun } from "lucide-react";
import api from "../services/api";
import { useTheme } from "../utils/theme";
import { formatApiError } from "../utils/format";
import "../styles/AuthPages.css";

function ResetPassword() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const [form, setForm] = useState({
        uid: params.get("uid") || "",
        token: params.get("token") || "",
        new_password: "",
        confirm_password: "",
    });

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (form.new_password !== form.confirm_password) {
            setError("Passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await api.post("users/reset-password/", form);

            setMessage("Password updated. Redirecting to sign in");

            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch (err) {
            setError(formatApiError(err, "Invalid or expired reset link"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <header className="auth-topbar">
                <div className="brand-lockup">
                    <span className="brand-mark" aria-hidden="true">
                        <Library size={16} strokeWidth={1.5} />
                    </span>
                    <span className="brand-name">Folio</span>
                </div>

                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={toggleTheme}
                    aria-label="Toggle color theme"
                >
                    {theme === "dark" ? (
                        <Sun size={16} strokeWidth={1.5} />
                    ) : (
                        <Moon size={16} strokeWidth={1.5} />
                    )}
                </button>
            </header>

            <main className="auth-center">
                <section className="auth-card">
                    <div className="auth-header">
                        <h1 className="auth-title">Set new password</h1>
                        <p className="auth-subtitle">
                            Choose a new password for your account
                        </p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="field">
                            <label className="field-label" htmlFor="reset-new">
                                New password
                            </label>
                            <input
                                id="reset-new"
                                className="input"
                                type="password"
                                name="new_password"
                                value={form.new_password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="reset-confirm">
                                Confirm password
                            </label>
                            <input
                                id="reset-confirm"
                                className="input"
                                type="password"
                                name="confirm_password"
                                value={form.confirm_password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        {error && (
                            <div className="banner banner-error" style={{ marginBottom: 0 }}>
                                <span className="banner-content">
                                    <AlertCircle size={16} strokeWidth={1.5} />
                                    {error}
                                </span>
                            </div>
                        )}

                        {message && (
                            <div className="banner banner-success" style={{ marginBottom: 0 }}>
                                <span className="banner-content">
                                    <CheckCircle2 size={16} strokeWidth={1.5} />
                                    {message}
                                </span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Reset password"}
                        </button>
                    </form>

                    <div className="auth-links">
                        <Link to="/login">Back to sign in</Link>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default ResetPassword;
