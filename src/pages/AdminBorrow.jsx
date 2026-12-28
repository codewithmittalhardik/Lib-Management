import { useCallback, useEffect, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Download,
    Loader2,
    RotateCcw,
    Search,
} from "lucide-react";
import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { formatApiError, formatDate } from "../utils/format";
import "../styles/Admin.css";

function AdminBorrow() {
    const [records, setRecords] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);

    const [returnTarget, setReturnTarget] = useState(null);
    const [returning, setReturning] = useState(false);

    const perPage = 8;

    const getRecords = useCallback(async () => {
        try {
            setError("");

            const res = await api.get("borrow/");

            if (Array.isArray(res.data)) {
                setRecords(res.data);
            } else {
                setRecords(res.data.results || []);
            }
        } catch {
            setError("Unable to load borrowing records");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        getRecords();
    }, [getRecords]);

    const confirmReturn = async () => {
        if (!returnTarget) return;
        setReturning(true);
        setError("");
        setMessage("");

        try {
            await api.post(`borrow/${returnTarget.id}/return_book/`);
            setMessage(`Record #${returnTarget.id} marked as returned`);
            setReturnTarget(null);
            await getRecords();
        } catch (err) {
            setError(formatApiError(err, "Unable to return book"));
            setReturnTarget(null);
        } finally {
            setReturning(false);
        }
    };

    const filteredRecords = records
        .filter((r) => {
            const value = search.toLowerCase();

            return (
                String(r.id).includes(value) ||
                String(r.user).includes(value) ||
                String(r.book).includes(value)
            );
        })
        .filter((r) => {
            if (status === "all") return true;
            return r.status === status;
        })
        .sort((a, b) => {
            if (sort === "newest") {
                return new Date(b.borrow_date) - new Date(a.borrow_date);
            }

            if (sort === "oldest") {
                return new Date(a.borrow_date) - new Date(b.borrow_date);
            }

            return 0;
        });

    const exportCSV = () => {
        const head = [
            "ID",
            "User ID",
            "Book ID",
            "Borrow Date",
            "Due Date",
            "Return Date",
            "Status",
        ];

        const rows = filteredRecords.map((r) => [
            r.id,
            r.user,
            r.book,
            r.borrow_date,
            r.due_date,
            r.return_date || "Not returned",
            r.status,
        ]);

        const csv = [head, ...rows]
            .map((row) =>
                row
                    .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
                    .join(",")
            )
            .join("\n");

        const file = new Blob([csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(file);
        const link = document.createElement("a");

        link.href = url;
        link.download = "borrow_records.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    const totalPages = Math.ceil(filteredRecords.length / perPage);
    const start = (page - 1) * perPage;
    const currentRecords = filteredRecords.slice(start, start + perPage);

    const resetFilters = () => {
        setSearch("");
        setStatus("all");
        setSort("newest");
        setPage(1);
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-state">
                    <Loader2 size={16} strokeWidth={1.5} className="spin" />
                    <span>Loading borrow records...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Borrow Records</h1>
                    <p className="page-subtitle">
                        <span className="mono">{filteredRecords.length}</span> records matching filter
                    </p>
                </div>

                <div className="page-actions">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={exportCSV}
                    >
                        <Download size={15} strokeWidth={1.5} />
                        <span>Export CSV</span>
                    </button>
                </div>
            </header>

            {message && (
                <div className="banner banner-success">
                    <span className="banner-content">
                        <CheckCircle2 size={16} strokeWidth={1.5} />
                        {message}
                    </span>
                </div>
            )}

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.5} />
                        {error}
                    </span>
                </div>
            )}

            <div className="toolbar">
                <div className="input-with-icon toolbar-grow">
                    <Search size={16} strokeWidth={1.5} />
                    <input
                        className="input"
                        type="text"
                        placeholder="Search by record ID, user ID, or book ID"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>

                <select
                    className="select toolbar-select"
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter status"
                >
                    <option value="all">All statuses</option>
                    <option value="borrowed">Borrowed</option>
                    <option value="returned">Returned</option>
                </select>

                <select
                    className="select toolbar-select"
                    value={sort}
                    onChange={(e) => {
                        setSort(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Sort order"
                >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>

                <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={resetFilters}
                >
                    Reset
                </button>
            </div>

            <div className="table-card">
                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>User ID</th>
                                <th>Book ID</th>
                                <th>Borrow date</th>
                                <th>Due date</th>
                                <th>Return date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {currentRecords.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="table-empty">
                                        No borrowing records found
                                    </td>
                                </tr>
                            ) : (
                                currentRecords.map((r) => (
                                    <tr key={r.id}>
                                        <td className="cell-mono">#{r.id}</td>
                                        <td className="cell-mono">#{r.user}</td>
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
                                        <td>
                                            {r.status === "borrowed" ? (
                                                <button
                                                    type="button"
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => setReturnTarget(r)}
                                                >
                                                    <RotateCcw size={14} strokeWidth={1.5} />
                                                    <span>Return</span>
                                                </button>
                                            ) : (
                                                <span
                                                    style={{
                                                        fontSize: "12px",
                                                        color: "var(--text-muted)",
                                                    }}
                                                >
                                                    Completed
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="pagination-bar">
                    <span className="mono">
                        Page {page} of {Math.max(totalPages, 1)}
                    </span>
                    <div className="pagination-controls">
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPage(page - 1)}
                            disabled={page <= 1}
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setPage(page + 1)}
                            disabled={page >= totalPages}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(returnTarget)}
                title="Confirm return"
                description={
                    returnTarget
                        ? `Mark borrow record #${returnTarget.id} (Book #${returnTarget.book}) as returned?`
                        : ""
                }
                confirmLabel="Mark returned"
                loading={returning}
                onConfirm={confirmReturn}
                onCancel={() => setReturnTarget(null)}
            />
        </div>
    );
}

export default AdminBorrow;
