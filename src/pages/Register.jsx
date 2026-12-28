import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Library, Moon, Sun } from "lucide-react";
import api from "../services/api";
import { useTheme } from "../utils/theme";
import { formatApiError } from "../utils/format";
import "../styles/AuthPages.css";

function Register() {
    const [form, setForm] = useState({
        username: "",
        email: "",
        password: "",
        confirm_password: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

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
                        <h1 className="auth-title">Create account</h1>
                        <p className="auth-subtitle">
                            Register for member catalog and borrowing access
                        </p>
                    </div>

                    <form className="auth-form" onSubmit={handleRegister}>
                        <div className="field">
                            <label className="field-label" htmlFor="reg-username">
                                Username
                            </label>
                            <input
                                id="reg-username"
                                className="input"
                                type="text"
                                name="username"
                                value={form.username}
                                onChange={handleChange}
                                placeholder="username"
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="reg-email">
                                Email
                            </label>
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

                        <div className="field">
                            <label className="field-label" htmlFor="reg-password">
                                Password
                            </label>
                            <input
                                id="reg-password"
                                className="input"
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="reg-confirm">
                                Confirm password
                            </label>
                            <input
                                id="reg-confirm"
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

                        {success && (
                            <div className="banner banner-success" style={{ marginBottom: 0 }}>
                                <span className="banner-content">
                                    <CheckCircle2 size={16} strokeWidth={1.5} />
                                    {success}
                                </span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <div className="auth-links">
                        <span>
                            Already have an account? <Link to="/login">Sign in</Link>
                        </span>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Register;
