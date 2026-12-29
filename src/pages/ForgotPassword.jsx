import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Library } from "lucide-react";
import api from "../services/api";
import "../styles/AuthPages.css";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setLoading(true);

        try {
            const res = await api.post("users/forgot-password/", {
                email,
            });

            setMessage(
                res.data.message ||
                    "If the account exists, a reset link will be sent."
            );
        } catch {
            setError("Unable to process your request");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <header className="auth-topbar">
                <Link to="/" className="brand-lockup">
                    <span className="brand-mark" aria-hidden="true">
                        <Library size={16} strokeWidth={1.5} />
                    </span>
                    <span className="brand-name">Library Management</span>
                </Link>
            </header>

            <main className="auth-center">
                <section className="auth-card">
                    <div className="auth-header">
                        <h1 className="auth-title">Reset password</h1>
                        <p className="auth-subtitle">
                            Enter your registered email to receive a reset link
                        </p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="field">
                            <label className="field-label" htmlFor="forgot-email">
                                Email address
                            </label>
                            <input
                                id="forgot-email"
                                className="input"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@domain.com"
                                autoComplete="email"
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
                            {loading ? "Sending..." : "Send reset link"}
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

export default ForgotPassword;
