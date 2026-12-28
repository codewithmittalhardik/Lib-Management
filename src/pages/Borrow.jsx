import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, RotateCcw } from "lucide-react";
import api from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import { formatApiError, formatDate } from "../utils/format";
import "../styles/Borrow.css";

function toLocalIsoDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

const NOW_DATE = new Date();
const TEN_DAYS_DATE = new Date(NOW_DATE);
TEN_DAYS_DATE.setDate(NOW_DATE.getDate() + 10);

const TODAY_ISO = toLocalIsoDate(NOW_DATE);
const TEN_DAYS_ISO = toLocalIsoDate(TEN_DAYS_DATE);

function Borrow() {
    const isStaff = localStorage.getItem("is_staff") === "true";
    const [searchParams] = useSearchParams();
    const [books, setBooks] = useState([]);
    const [records, setRecords] = useState([]);
    const [bookId, setBookId] = useState(() => searchParams.get("book") || "");
    const [dueDate, setDueDate] = useState(TEN_DAYS_ISO);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [returnTarget, setReturnTarget] = useState(null);
    const [returning, setReturning] = useState(false);

    const minDueDate = TODAY_ISO;

    const getData = useCallback(async () => {
        try {
            const res = await Promise.all([api.get("books/"), api.get("borrow/")]);

            const bookData = res[0].data;
            const borrowData = res[1].data;

            setBooks(Array.isArray(bookData) ? bookData : bookData.results || []);
            setRecords(
                Array.isArray(borrowData) ? borrowData : borrowData.results || []
            );
        } catch {
            setError("Unable to load borrowing data");
        }
    }, []);

    useEffect(() => {
        getData();
    }, [getData]);

    const handleBorrow = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setLoading(true);

        try {
            await api.post("borrow/", {
                book: bookId,
                due_date: isStaff ? dueDate : TEN_DAYS_ISO,
            });

            setMessage("Book borrowed");
            setBookId("");
            setDueDate(TEN_DAYS_ISO);
            await getData();
        } catch (err) {
            setError(formatApiError(err, "Unable to borrow book"));
        } finally {
            setLoading(false);
        }
    };

    const confirmReturn = async () => {
        if (!returnTarget) return;

        setError("");
        setMessage("");
        setReturning(true);

        try {
            await api.post(`borrow/${returnTarget.id}/return_book/`);
            setMessage("Book marked as returned");
            setReturnTarget(null);
            await getData();
        } catch (err) {
            setError(formatApiError(err, "Unable to return book"));
            setReturnTarget(null);
        } finally {
            setReturning(false);
        }
    };

    const activeCount = records.filter((r) => r.status === "borrowed").length;
    const availableBooks = books.filter((b) => b.is_available);

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Borrowed Books</h1>
                    <p className="page-subtitle">
                        Borrow available books and manage returns
                    </p>
                </div>

                <div className="page-actions">
                    <span className="badge badge-accent mono">
                        {activeCount} currently borrowed
                    </span>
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

            <div className="borrow-layout">
                <form className="surface-card borrow-form-stack" onSubmit={handleBorrow}>
                    <h2 className="section-heading" style={{ marginBottom: 0 }}>
                        Borrow a book
                    </h2>

                    <div className="field">
                        <label className="field-label" htmlFor="borrow-book">
                            Title
                        </label>
                        <select
                            id="borrow-book"
                            className="select"
                            value={bookId}
                            onChange={(e) => setBookId(e.target.value)}
                            required
                        >
                            <option value="">Select available book</option>
                            {availableBooks.map((book) => (
                                <option key={book.id} value={book.id}>
                                    {book.title} — {book.author}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="borrow-due">
                            Due date
                        </label>
                        <input
                            id="borrow-due"
                            className="input mono"
                            type="date"
                            value={isStaff ? dueDate : TEN_DAYS_ISO}
                            onChange={(e) => setDueDate(e.target.value)}
                            min={minDueDate}
                            readOnly={!isStaff}
                            required
                        />
                        <span className="section-caption">
                            {isStaff
                                ? "Defaults to 10 days from today"
                                : "Standard 10-day borrowing period"}
                        </span>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Issuing..." : "Borrow book"}
                    </button>
                </form>

                <div className="table-card">
                    <div
                        className="section-header-row"
                        style={{ padding: "16px 16px 12px", marginBottom: 0 }}
                    >
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            Borrow history
                        </h2>
                        <span className="mono" style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                            {records.length} total
                        </span>
                    </div>

                    <div className="table-scroll">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Book</th>
                                    <th>Borrowed</th>
                                    <th>Due</th>
                                    <th>Returned</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {records.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-empty">
                                            No borrowing records found
                                        </td>
                                    </tr>
                                ) : (
                                    records.map((record) => (
                                        <tr key={record.id}>
                                            <td className="cell-mono">#{record.id}</td>
                                            <td>
                                                {record.book_title || `Book #${record.book}`}
                                            </td>
                                            <td className="cell-mono">
                                                {formatDate(record.borrow_date)}
                                            </td>
                                            <td className="cell-mono">
                                                {formatDate(record.due_date)}
                                            </td>
                                            <td className="cell-mono">
                                                {record.return_date
                                                    ? formatDate(record.return_date)
                                                    : "—"}
                                            </td>
                                            <td>
                                                <span
                                                    className={`badge ${
                                                        record.status === "returned"
                                                            ? "badge-positive"
                                                            : "badge-warning"
                                                    }`}
                                                >
                                                    <span className="badge-dot" />
                                                    {record.status === "returned"
                                                        ? "Returned"
                                                        : "Borrowed"}
                                                </span>
                                            </td>
                                            <td>
                                                {record.status === "borrowed" ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => setReturnTarget(record)}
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
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(returnTarget)}
                title="Confirm book return"
                description={
                    returnTarget
                        ? `Mark "${
                              returnTarget.book_title || `Book #${returnTarget.book}`
                          }" as returned?`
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

export default Borrow;
