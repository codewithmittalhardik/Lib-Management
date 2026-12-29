import { useEffect, useState } from "react";
import { AlertCircle, Eye, EyeOff, KeyRound, Loader2, X } from "lucide-react";
import api from "../services/api";
import { formatApiError } from "../utils/format";
import "../styles/ConfirmDialog.css";
import "../styles/Admin.css";

function normalizeErrorList(value) {
    if (!value) return [];
    if (Array.isArray(value)) {
        return value.map((item) => String(item)).filter(Boolean);
    }
    return [String(value)];
}

function SetPasswordModal({ user, onClose, onSuccess }) {
    const [form, setForm] = useState({
        new_password: "",
        confirm_password: "",
    });
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({
        new_password: [],
        confirm_password: [],
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !loading) {
                onClose();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [loading, onClose]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setFieldErrors((prev) => ({ ...prev, [name]: [] }));
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const nextErrors = {
            new_password: [],
            confirm_password: [],
        };

        if (!form.new_password) {
            nextErrors.new_password.push("New password is required.");
        }
        if (!form.confirm_password) {
            nextErrors.confirm_password.push("Confirm password is required.");
        } else if (form.new_password && form.new_password !== form.confirm_password) {
            nextErrors.confirm_password.push("Passwords do not match.");
        }

        if (nextErrors.new_password.length > 0 || nextErrors.confirm_password.length > 0) {
            setFieldErrors(nextErrors);
            return;
        }

        setFieldErrors({ new_password: [], confirm_password: [] });
        setLoading(true);

        try {
            const res = await api.post(`users/admin/users/${user.id}/set-password/`, {
                new_password: form.new_password,
                confirm_password: form.confirm_password,
            });
            const successMsg = res.data?.message || "Password updated successfully";
            onSuccess(successMsg, user);
        } catch (err) {
            const data = err?.response?.data;
            const apiErrors = data?.errors;

            if (apiErrors && typeof apiErrors === "object") {
                const newPwdErrors = normalizeErrorList(apiErrors.new_password);
                const confirmPwdErrors = normalizeErrorList(apiErrors.confirm_password);
                const otherErrors = Object.entries(apiErrors)
                    .filter(([key]) => key !== "new_password" && key !== "confirm_password")
                    .flatMap(([, val]) => normalizeErrorList(val));

                setFieldErrors({
                    new_password: newPwdErrors,
                    confirm_password: confirmPwdErrors,
                });

                if (otherErrors.length > 0) {
                    setError(otherErrors.join(" · "));
                } else if (newPwdErrors.length === 0 && confirmPwdErrors.length === 0) {
                    setError(formatApiError(err, "Unable to update password"));
                }
            } else {
                setError(formatApiError(err, "Unable to update password"));
            }
        } finally {
            setLoading(false);
        }
    };

    const userLabel = [user.username, user.email].filter(Boolean).join(" · ");

    return (
        <div
            className="dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="set-password-dialog-title"
            onClick={(e) => {
                if (e.target === e.currentTarget && !loading) {
                    onClose();
                }
            }}
        >
            <div className="dialog-panel set-password-panel">
                <div className="modal-header-row">
                    <div className="modal-title-group">
                        <span className="modal-icon-badge" aria-hidden="true">
                            <KeyRound size={16} strokeWidth={1.75} />
                        </span>
                        <div>
                            <h3 id="set-password-dialog-title" className="dialog-title" style={{ marginBottom: "2px" }}>
                                Set password
                            </h3>
                            <p className="dialog-description" style={{ marginBottom: 0 }}>
                                Update credentials for <strong>{userLabel || `#${user.id}`}</strong>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                    >
                        <X size={16} strokeWidth={1.75} />
                    </button>
                </div>

                <form className="set-password-form" onSubmit={handleSubmit} noValidate>
                    <div className="field">
                        <label className="field-label" htmlFor="admin-set-new-password">
                            New password
                        </label>
                        <div className="password-input-wrap">
                            <input
                                id="admin-set-new-password"
                                className={`input ${fieldErrors.new_password.length > 0 ? "input-error" : ""}`}
                                type={showNew ? "text" : "password"}
                                name="new_password"
                                value={form.new_password}
                                onChange={handleChange}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                aria-invalid={fieldErrors.new_password.length > 0}
                                autoFocus
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowNew((v) => !v)}
                                aria-label={showNew ? "Hide new password" : "Show new password"}
                                tabIndex={-1}
                            >
                                {showNew ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>
                        {fieldErrors.new_password.length > 0 && (
                            <div className="field-error-list" role="alert">
                                {fieldErrors.new_password.map((msg, idx) => (
                                    <span key={idx}>{msg}</span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="admin-set-confirm-password">
                            Confirm password
                        </label>
                        <div className="password-input-wrap">
                            <input
                                id="admin-set-confirm-password"
                                className={`input ${fieldErrors.confirm_password.length > 0 ? "input-error" : ""}`}
                                type={showConfirm ? "text" : "password"}
                                name="confirm_password"
                                value={form.confirm_password}
                                onChange={handleChange}
                                placeholder="Re-enter new password"
                                autoComplete="new-password"
                                aria-invalid={fieldErrors.confirm_password.length > 0}
                                disabled={loading}
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowConfirm((v) => !v)}
                                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                                tabIndex={-1}
                            >
                                {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>
                        {fieldErrors.confirm_password.length > 0 && (
                            <div className="field-error-list" role="alert">
                                {fieldErrors.confirm_password.map((msg, idx) => (
                                    <span key={idx}>{msg}</span>
                                ))}
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="banner banner-error" style={{ marginBottom: 0 }}>
                            <span className="banner-content">
                                <AlertCircle size={16} strokeWidth={1.5} />
                                {error}
                            </span>
                        </div>
                    )}

                    <div className="dialog-actions" style={{ marginTop: "4px" }}>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={14} strokeWidth={1.75} className="spin" />
                                    <span>Updating...</span>
                                </>
                            ) : (
                                "Update password"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SetPasswordModal;
