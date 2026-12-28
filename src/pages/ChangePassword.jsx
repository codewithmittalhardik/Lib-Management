import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import { formatApiError } from "../utils/format";
import "../styles/Profile.css";

function ChangePassword() {
    const [form, setForm] = useState({
        old_password: "",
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
            setError("New passwords do not match");
            return;
        }

        setLoading(true);

        try {
            await api.post("users/change-password/", form);

            setMessage("Password updated");

            setForm({
                old_password: "",
                new_password: "",
                confirm_password: "",
            });
        } catch (err) {
            setError(formatApiError(err, "Unable to change password"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Security</h1>
                    <p className="page-subtitle">
                        Update your account password
                    </p>
                </div>
            </header>

            <form className="surface-card account-form" onSubmit={handleSubmit}>
                <div className="field">
                    <label className="field-label" htmlFor="cp-old">
                        Current password
                    </label>
                    <input
                        id="cp-old"
                        className="input"
                        type="password"
                        name="old_password"
                        value={form.old_password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        autoComplete="current-password"
                        required
                    />
                </div>

                <div className="field">
                    <label className="field-label" htmlFor="cp-new">
                        New password
                    </label>
                    <input
                        id="cp-new"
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
                    <label className="field-label" htmlFor="cp-confirm">
                        Confirm new password
                    </label>
                    <input
                        id="cp-confirm"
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

                <div className="account-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Updating..." : "Update password"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ChangePassword;
