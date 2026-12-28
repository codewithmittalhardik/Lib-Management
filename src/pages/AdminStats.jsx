import { useCallback, useEffect, useRef, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    RefreshCw,
    Search,
} from "lucide-react";
import api from "../services/api";
import { formatDate } from "../utils/format";
import "../styles/Admin.css";

function AdminStats() {
    const [stats, setStats] = useState({});
    const [recent, setRecent] = useState([]);
    const [recentUsers, setRecentUsers] = useState([]);
    const [userSearch, setUserSearch] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState("");
    const lock = useRef(false);

    const getStats = useCallback(async (showBanner = false) => {
        if (lock.current) return;
        lock.current = true;

        try {
            setLoading(true);
            setError("");
            if (showBanner) setSuccess("");

            const res = await Promise.all([
                api.get("admin/stats/"),
                api.get("borrow/"),
                api.get("users/admin/users/"),
            ]);

            setStats(res[0].data);

            const data = res[1].data;
            const list = Array.isArray(data) ? data : data.results || [];
            setRecent(list.slice(0, 5));

            const userData = res[2].data;
            const userList = Array.isArray(userData)
                ? userData
                : userData.results || [];

            const sortedUsers = [...userList].sort(
                (a, b) => new Date(b.date_joined) - new Date(a.date_joined)
            );
            setRecentUsers(sortedUsers.slice(0, 5));

            setLastUpdated(new Date().toLocaleTimeString());
            if (showBanner) {
                setSuccess("Telemetry refreshed");
                setTimeout(() => {
                    setSuccess("");
                }, 3000);
            }
        } catch {
            setError("Unable to load telemetry data");
        } finally {
            setLoading(false);
            lock.current = false;
        }
    }, []);

    useEffect(() => {
        getStats(false);

        const timer = setInterval(() => {
            getStats(false);
        }, 60000);

        return () => clearInterval(timer);
    }, [getStats]);

    const filteredUsers = recentUsers.filter(
        (u) =>
            (u.username || "").toLowerCase().includes(userSearch.toLowerCase()) ||
            (u.email || "").toLowerCase().includes(userSearch.toLowerCase())
    );

    const total = stats.total_books || 0;
    const available = stats.available_books || 0;
    const borrowed = stats.borrowed_books || 0;
    const returned = stats.returned_books || 0;
    const totalRecords = borrowed + returned;

    const availablePer = total ? (available / total) * 100 : 0;
    const borrowedPer = total ? (borrowed / total) * 100 : 0;
    const returnedPer = totalRecords ? (returned / totalRecords) * 100 : 0;
    const borrowedRecordPer = totalRecords ? (borrowed / totalRecords) * 100 : 0;

    return (
        <section aria-label="Library telemetry">
            <div className="telemetry-meta-bar">
                <div className="telemetry-meta-left">
                    <span className="telemetry-live-tag">
                        <span className="telemetry-live-dot" aria-hidden="true" />
                        Auto-refresh 60s
                    </span>
                    {lastUpdated && (
                        <span className="telemetry-timestamp mono">
                            Updated {lastUpdated}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => getStats(true)}
                    disabled={loading}
                >
                    <RefreshCw
                        size={14}
                        strokeWidth={1.5}
                        className={loading ? "spin" : ""}
                    />
                    <span>{loading ? "Refreshing..." : "Refresh"}</span>
                </button>
            </div>

            {success && (
                <div className="banner banner-success">
                    <span className="banner-content">
                        <CheckCircle2 size={16} strokeWidth={1.5} />
                        {success}
                    </span>
                </div>
            )}

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.5} />
                        {error}
                    </span>
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => getStats(true)}
                        disabled={loading}
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="stat-grid">
                <div className="stat-card">
                    <span className="stat-label">Registered users</span>
                    <span className="stat-value">{stats.total_users ?? 0}</span>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Total titles</span>
                    <span className="stat-value">{total}</span>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Available</span>
                    <span className="stat-value is-accent">{available}</span>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Active loans</span>
                    <span className="stat-value">{borrowed}</span>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Returned</span>
                    <span className="stat-value">{returned}</span>
                </div>
            </div>

            <div className="telemetry-grid">
                <div className="surface-card chart-card">
                    <div className="section-header-row" style={{ marginBottom: 0 }}>
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            Circulation breakdown
                        </h2>
                        <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            {total} catalog · {totalRecords} loans
                        </span>
                    </div>

                    <div className="chart-block">
                        <div className="chart-block-header">
                            <span className="chart-block-title">Inventory availability</span>
                            <span className="chart-block-figure mono">
                                {availablePer.toFixed(1)}% available
                            </span>
                        </div>
                        <div className="segmented-track" aria-label="Inventory availability">
                            <div
                                className="segmented-fill-positive"
                                style={{ width: `${Math.min(availablePer, 100)}%` }}
                            />
                            <div
                                className="segmented-fill-accent"
                                style={{
                                    width: `${Math.min(borrowedPer, Math.max(0, 100 - availablePer))}%`,
                                }}
                            />
                        </div>
                        <div className="chart-legend">
                            <span className="legend-item">
                                <span className="legend-swatch swatch-positive" />
                                Available <span className="mono">{available}</span>
                            </span>
                            <span className="legend-item">
                                <span className="legend-swatch swatch-accent" />
                                Checked out <span className="mono">{borrowed}</span>
                            </span>
                        </div>
                    </div>

                    <div className="chart-block">
                        <div className="chart-block-header">
                            <span className="chart-block-title">Loan completion ratio</span>
                            <span className="chart-block-figure mono">
                                {returnedPer.toFixed(1)}% returned
                            </span>
                        </div>
                        <div className="segmented-track" aria-label="Loan completion ratio">
                            <div
                                className="segmented-fill-positive"
                                style={{ width: `${Math.min(returnedPer, 100)}%` }}
                            />
                            <div
                                className="segmented-fill-accent"
                                style={{
                                    width: `${Math.min(
                                        borrowedRecordPer,
                                        Math.max(0, 100 - returnedPer)
                                    )}%`,
                                }}
                            />
                        </div>
                        <div className="chart-legend">
                            <span className="legend-item">
                                <span className="legend-swatch swatch-positive" />
                                Returned <span className="mono">{returned}</span>
                            </span>
                            <span className="legend-item">
                                <span className="legend-swatch swatch-accent" />
                                Active <span className="mono">{borrowed}</span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="table-card">
                    <div className="card-header-bar">
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            Recent loans
                        </h2>
                        <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            Latest 5
                        </span>
                    </div>
                    <div className="table-scroll">
                        <table className="data-table" style={{ minWidth: "360px" }}>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Book</th>
                                    <th>Due</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recent.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="table-empty">
                                            No recent records
                                        </td>
                                    </tr>
                                ) : (
                                    recent.map((r) => (
                                        <tr key={r.id}>
                                            <td className="cell-mono">#{r.id}</td>
                                            <td>{r.book_title || `Book #${r.book}`}</td>
                                            <td className="cell-mono">{formatDate(r.due_date)}</td>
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
            </div>

            <div className="table-card" style={{ marginBottom: "24px" }}>
                <div className="card-header-bar">
                    <h2 className="section-heading" style={{ marginBottom: 0 }}>
                        Recent registrations
                    </h2>

                    <div className="input-with-icon">
                        <Search size={15} strokeWidth={1.5} />
                        <input
                            className="input"
                            type="text"
                            placeholder="Filter username or email"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Joined</th>
                                <th>Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="table-empty">
                                        No matching users
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id}>
                                        <td className="cell-mono">#{u.id}</td>
                                        <td>{u.username}</td>
                                        <td className="cell-muted">{u.email}</td>
                                        <td className="cell-mono">
                                            {formatDate(u.date_joined)}
                                        </td>
                                        <td>
                                            <span
                                                className={`badge ${
                                                    u.is_staff ? "badge-accent" : ""
                                                }`}
                                            >
                                                {u.is_staff ? "Staff" : "Member"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}

export default AdminStats;
