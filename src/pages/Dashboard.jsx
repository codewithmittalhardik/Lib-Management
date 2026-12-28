import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    AlertCircle,
    ArrowRight,
    BookOpen,
    Loader2,
    Repeat,
    User,
} from "lucide-react";
import api from "../services/api";
import { formatDate } from "../utils/format";
import "../styles/Dashboard.css";

function Dashboard() {
    const [total, setTotal] = useState(0);
    const [available, setAvailable] = useState(0);
    const [borrowed, setBorrowed] = useState(0);
    const [recentRecords, setRecentRecords] = useState([]);
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const isStaff = localStorage.getItem("is_staff") === "true";

    useEffect(() => {
        let active = true;

        const getData = async () => {
            try {
                const res = await Promise.all([
                    api.get("books/"),
                    api.get("books/?is_available=true"),
                    api.get("borrow/"),
                    api.get("users/profile/"),
                ]);

                if (!active) return;

                const books = res[0].data;
                const avail = res[1].data;
                const bor = res[2].data;
                const borrowList = Array.isArray(bor) ? bor : bor.results || [];

                setTotal(books.count ?? books.length ?? books.results?.length ?? 0);
                setAvailable(avail.count ?? avail.length ?? avail.results?.length ?? 0);
                setBorrowed(bor.count ?? bor.length ?? borrowList.length ?? 0);
                setRecentRecords(borrowList.slice(0, 6));
                setUser(res[3].data);
            } catch {
                if (!active) return;
                setError("Unable to load dashboard data. Verify API connection and session.");
            } finally {
                if (active) setLoading(false);
            }
        };

        getData();
        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-state">
                    <Loader2 size={16} strokeWidth={1.5} className="spin" />
                    <span>Loading workspace...</span>
                </div>
            </div>
        );
    }

    const username = user?.user?.username || "Member";

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Overview</h1>
                    <p className="page-subtitle">
                        Signed in as <span className="mono">{username}</span>
                    </p>
                </div>

                <div className="page-actions">
                    <Link to="/books" className="btn btn-secondary">
                        Browse catalog
                    </Link>
                    <Link to="/borrow" className="btn btn-primary">
                        Issue loan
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

            <section className="stat-grid" aria-label="Library metrics">
                <div className="stat-card">
                    <span className="stat-label">Total titles</span>
                    <span className="stat-value">{total}</span>
                    <span className="stat-meta">Catalog inventory</span>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Available now</span>
                    <span className="stat-value is-accent">{available}</span>
                    <span className="stat-meta">Ready for circulation</span>
                </div>

                <div className="stat-card">
                    <span className="stat-label">Borrow records</span>
                    <span className="stat-value">{borrowed}</span>
                    <span className="stat-meta">Associated with account</span>
                </div>
            </section>

            <section className="dashboard-grid">
                <div className="table-card">
                    <div
                        className="section-header-row"
                        style={{ padding: "16px 16px 12px", marginBottom: 0 }}
                    >
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            Recent circulation
                        </h2>
                        <Link to="/borrow" className="btn btn-ghost btn-sm">
                            View all
                        </Link>
                    </div>

                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Record</th>
                                    <th>Title</th>
                                    <th>Borrowed</th>
                                    <th>Due</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentRecords.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="table-empty">
                                            No borrowing records yet
                                        </td>
                                    </tr>
                                ) : (
                                    recentRecords.map((r) => (
                                        <tr key={r.id}>
                                            <td className="cell-mono">#{r.id}</td>
                                            <td>{r.book_title || `Book #${r.book}`}</td>
                                            <td className="cell-mono">{formatDate(r.borrow_date)}</td>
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

                <aside className="surface-card">
                    <h2 className="section-heading">Quick navigation</h2>

                    <div className="quick-links-list">
                        <Link to="/books" className="quick-link-row">
                            <div className="quick-link-left">
                                <BookOpen size={16} strokeWidth={1.5} />
                                <div>
                                    <div className="quick-link-title">Catalog</div>
                                    <div className="quick-link-meta">
                                        Search, filter, and inspect books
                                    </div>
                                </div>
                            </div>
                            <ArrowRight size={15} strokeWidth={1.5} className="quick-link-arrow" />
                        </Link>

                        <Link to="/borrow" className="quick-link-row">
                            <div className="quick-link-left">
                                <Repeat size={16} strokeWidth={1.5} />
                                <div>
                                    <div className="quick-link-title">Circulation</div>
                                    <div className="quick-link-meta">
                                        Borrow titles and log returns
                                    </div>
                                </div>
                            </div>
                            <ArrowRight size={15} strokeWidth={1.5} className="quick-link-arrow" />
                        </Link>

                        <Link to="/profile" className="quick-link-row">
                            <div className="quick-link-left">
                                <User size={16} strokeWidth={1.5} />
                                <div>
                                    <div className="quick-link-title">Profile</div>
                                    <div className="quick-link-meta">
                                        Contact details and avatar
                                    </div>
                                </div>
                            </div>
                            <ArrowRight size={15} strokeWidth={1.5} className="quick-link-arrow" />
                        </Link>

                        {isStaff && (
                            <Link to="/admin" className="quick-link-row">
                                <div className="quick-link-left">
                                    <Activity size={16} strokeWidth={1.5} />
                                    <div>
                                        <div className="quick-link-title">Admin console</div>
                                        <div className="quick-link-meta">
                                            Telemetry, users, and inventory
                                        </div>
                                    </div>
                                </div>
                                <ArrowRight
                                    size={15}
                                    strokeWidth={1.5}
                                    className="quick-link-arrow"
                                />
                            </Link>
                        )}
                    </div>
                </aside>
            </section>
        </div>
    );
}

export default Dashboard;
