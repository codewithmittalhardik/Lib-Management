import "../styles/ConfirmDialog.css";

function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = "Confirm",
    danger = false,
    loading = false,
    onConfirm,
    onCancel,
}) {
    if (!open) return null;

    return (
        <div
            className="dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
        >
            <div className="dialog-panel">
                <h3 id="confirm-dialog-title" className="dialog-title">
                    {title}
                </h3>
                {description && (
                    <p className="dialog-description">{description}</p>
                )}
                <div className="dialog-actions">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Processing..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmDialog;
