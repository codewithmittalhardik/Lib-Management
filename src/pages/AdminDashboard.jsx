import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, BookMarked, Library, Users } from "lucide-react";
import api from "../services/api";
import AdminStats from "./AdminStats";
import { formatDate } from "../utils/format";
import "../styles/Admin.css";

function AdminDashboard() {
    const [records, setRecords] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const getData = async () => {
            try {
                setError("");
                const res = await api.get("borrow/");
                if (!active) return;
                const r = res.data;
                setRecords(Array.isArray(r) ? r : r.results || []);
            } catch {
                if (!active) return;
                setError("Unable to load borrowing records");
            }
        };

        getData();
        return () => {
            active = false;
        };
    }, []);

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Reports & Telemetry</h1>
                    <p className="page-subtitle">
                        Circulation analytics, collection capacity, and member activity
                    </p>
                </div>

                <div className="page-actions">
                    <Link to="/admin/users" className="btn btn-secondary">
                        <Users size={15} strokeWidth={1.75} />
                        <span>Members</span>
                    </Link>
                    <Link to="/admin/books" className="btn btn-secondary">
                        <BookMarked size={15} strokeWidth={1.75} />
                        <span>Inventory</span>
                    </Link>
                    <Link to="/admin/borrow" className="btn btn-primary">
                        <Library size={15} strokeWidth={1.75} />
                        <span>Borrow Records</span>
                    </Link>
                </div>
            </header>

            <AdminStats />

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.75} />
                        {error}
                    </span>
                </div>
            )}

            <div className="table-card">
                <div className="card-header-bar">
                    <div>
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            All borrowing records
                        </h2>
                        <p className="section-caption">
                            Complete audit log across all members
                        </p>
                    </div>
                    <span className="kbd mono">{records.length} entries</span>
                </div>

                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Book</th>
                                <th>Borrowed</th>
                                <th>Due</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="table-empty">
                                        No records found
                                    </td>
                                </tr>
                            ) : (
                                records.map((r) => (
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
                                                {r.status === "returned" ? "Returned" : "Borrowed"}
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
    );
}

export default AdminDashboard;
