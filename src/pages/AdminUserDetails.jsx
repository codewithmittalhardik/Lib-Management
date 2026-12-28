import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import api from "../services/api";
import { formatDate } from "../utils/format";
import "../styles/Admin.css";

function AdminUserDetails() {
    const { id } = useParams();

    const [user, setUser] = useState(null);
    const [records, setRecords] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const load = async () => {
            try {
                const [userRes, recRes] = await Promise.all([
                    api.get(`users/admin/users/${id}/details/`),
                    api.get(`borrow/user/${id}/`),
                ]);

                if (!active) return;

                setUser(userRes.data);
                const r = recRes.data;
                setRecords(Array.isArray(r) ? r : r.results || []);
            } catch {
                if (!active) return;
                setError("Unable to load user details or borrowing history");
            } finally {
                if (active) setLoading(false);
            }
        };

        load();
        return () => {
            active = false;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-state">
                    <Loader2 size={16} strokeWidth={1.5} className="spin" />
                    <span>Loading account details...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">
                        {user ? user.username : `User #${id}`}
                    </h1>
                    <p className="page-subtitle">
                        Account record <span className="mono">#{id}</span>
                    </p>
                </div>

                <div className="page-actions">
                    {user && (
                        <>
                            <span className={`badge ${user.is_staff ? "badge-accent" : ""}`}>
                                {user.is_staff ? "Staff" : "Member"}
                            </span>
                            <span
                                className={`badge ${
                                    user.is_active ? "badge-positive" : "badge-negative"
                                }`}
                            >
                                <span className="badge-dot" />
                                {user.is_active ? "Active" : "Inactive"}
                            </span>
                        </>
                    )}
                    <Link to="/admin/users" className="btn btn-secondary">
                        <ArrowLeft size={15} strokeWidth={1.5} />
                        <span>Back to users</span>
                    </Link>
                </div>
            </header>

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.5} />
                        {error}
                    </span>
                </div>
            )}

            {user ? (
                <>
                    <section className="user-meta-grid" aria-label="User attributes">
                        <div className="user-meta-item">
                            <div className="user-meta-label">Account ID</div>
                            <div className="user-meta-value mono">#{user.id}</div>
                        </div>
                        <div className="user-meta-item">
                            <div className="user-meta-label">Username</div>
                            <div className="user-meta-value">{user.username}</div>
                        </div>
                        <div className="user-meta-item">
                            <div className="user-meta-label">Email</div>
                            <div className="user-meta-value">{user.email || "—"}</div>
                        </div>
                        <div className="user-meta-item">
                            <div className="user-meta-label">Full name</div>
                            <div className="user-meta-value">
                                {[user.first_name, user.last_name].filter(Boolean).join(" ") ||
                                    "—"}
                            </div>
                        </div>
                    </section>

                    <div className="table-card">
                        <div className="card-header-bar">
                            <h2 className="section-heading" style={{ marginBottom: 0 }}>
                                Borrowing history
                            </h2>
                            <span
                                className="mono"
                                style={{ fontSize: "12px", color: "var(--text-muted)" }}
                            >
                                {records.length} records
                            </span>
                        </div>

                        <div className="table-scroll">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Book ID</th>
                                        <th>Borrow date</th>
                                        <th>Due date</th>
                                        <th>Return date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {records.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="table-empty">
                                                This user has no borrowing history
                                            </td>
                                        </tr>
                                    ) : (
                                        records.map((r) => (
                                            <tr key={r.id}>
                                                <td className="cell-mono">#{r.book}</td>
                                                <td className="cell-mono">
                                                    {formatDate(r.borrow_date)}
                                                </td>
                                                <td className="cell-mono">
                                                    {formatDate(r.due_date)}
                                                </td>
                                                <td className="cell-mono">
                                                    {r.return_date
                                                        ? formatDate(r.return_date)
                                                        : "—"}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`badge ${
                                                            r.status === "returned"
                                                                ? "badge-positive"
                                                                : "badge-warning"
                                                        }`}
                                                    >
                                                        <span className="badge-dot" />
                                                        {r.status === "returned"
                                                            ? "Returned"
                                                            : "Borrowed"}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                !error && (
                    <div className="surface-card table-empty">User not found</div>
                )
            )}
        </div>
    );
}

export default AdminUserDetails;
