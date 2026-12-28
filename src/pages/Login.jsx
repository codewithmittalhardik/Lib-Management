import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Library, Moon, Sun } from "lucide-react";
import api from "../services/api";
import { useTheme } from "../utils/theme";
import "../styles/AuthPages.css";

function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const res = await api.post("users/login/", {
                username,
                password,
            });

            localStorage.setItem("access", res.data.access);
            localStorage.setItem("refresh", res.data.refresh);
            localStorage.setItem("is_staff", res.data.is_staff);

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
                        <h1 className="auth-title">Sign in to Folio</h1>
                        <p className="auth-subtitle">
                            Library circulation and catalog console
                        </p>
                    </div>

                    <form className="auth-form" onSubmit={handleLogin}>
                        <div className="field">
                            <label className="field-label" htmlFor="login-username">
                                Username
                            </label>
                            <input
                                id="login-username"
                                className="input"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="username"
                                autoComplete="username"
                                required
                            />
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
                                        color: "var(--text-secondary)",
                                        textDecoration: "none",
                                    }}
                                >
                                    Forgot password
                                </Link>
                            </div>
                            <input
                                id="login-password"
                                className="input"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                autoComplete="current-password"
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

                        <button
                            type="submit"
                            className="btn btn-primary auth-submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <div className="auth-links">
                        <span>
                            No account yet? <Link to="/register">Create account</Link>
                        </span>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Login;
