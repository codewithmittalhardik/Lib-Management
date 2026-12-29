import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Download, KeyRound, Loader2, Search, X } from "lucide-react";
import api from "../services/api";
import SetPasswordModal from "../components/SetPasswordModal";
import { formatApiError } from "../utils/format";
import "../styles/Admin.css";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const getUsers = useCallback(async () => {
        try {
            setError("");

            const res = await api.get("users/admin/users/");

            if (Array.isArray(res.data)) {
                setUsers(res.data);
            } else {
                setUsers(res.data.results || []);
            }
        } catch {
            setError("Unable to load users");
        } finally {
            setLoading(false);
        }
    }, []);

    const updateUser = async (id, data) => {
        try {
            setError("");
            setSuccessMessage("");
            await api.patch(`users/admin/users/${id}/`, data);
            await getUsers();
        } catch (err) {
            setError(formatApiError(err, "Unable to update user"));
        }
    };

    const handlePasswordUpdated = (msg, targetUser) => {
        setSelectedUser(null);
        setError("");
        setSuccessMessage(
            targetUser?.username ? `${msg} (${targetUser.username})` : msg
        );
    };

    useEffect(() => {
        getUsers();
    }, [getUsers]);

    const filteredUsers = users.filter(
        (u) =>
            (u.username || "").toLowerCase().includes(search.toLowerCase()) ||
            (u.email || "").toLowerCase().includes(search.toLowerCase())
    );

    const exportCSV = () => {
        const head = [
            "ID",
            "Username",
            "Email",
            "First Name",
            "Last Name",
            "Staff",
            "Active",
        ];

        const rows = filteredUsers.map((u) => [
            u.id,
            u.username,
            u.email,
            u.first_name,
            u.last_name,
            u.is_staff ? "Yes" : "No",
            u.is_active ? "Yes" : "No",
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
        link.download = "users.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-state">
                    <Loader2 size={16} strokeWidth={1.5} className="spin" />
                    <span>Loading user directory...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Users</h1>
                    <p className="page-subtitle">
                        <span className="mono">{filteredUsers.length}</span> accounts matching query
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

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.5} />
                        {error}
                    </span>
                </div>
            )}

            {successMessage && (
                <div className="banner banner-success" role="status">
                    <span className="banner-content">
                        <CheckCircle2 size={16} strokeWidth={1.5} />
                        {successMessage}
                    </span>
                    <button
                        type="button"
                        className="banner-close-btn"
                        onClick={() => setSuccessMessage("")}
                        aria-label="Dismiss notification"
                    >
                        <X size={15} strokeWidth={1.75} />
                    </button>
                </div>
            )}

            <div className="toolbar">
                <div className="input-with-icon toolbar-grow">
                    <Search size={16} strokeWidth={1.5} />
                    <input
                        className="input"
                        type="text"
                        placeholder="Search by username or email"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="table-card">
                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="table-empty">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => {
                                    const fullName = [u.first_name, u.last_name]
                                        .filter(Boolean)
                                        .join(" ");

                                    return (
                                        <tr key={u.id}>
                                            <td className="cell-mono">#{u.id}</td>
                                            <td>{u.username}</td>
                                            <td className="cell-muted">{u.email}</td>
                                            <td className="cell-muted">{fullName || "—"}</td>
                                            <td>
                                                <span
                                                    className={`badge ${
                                                        u.is_staff ? "badge-accent" : ""
                                                    }`}
                                                >
                                                    {u.is_staff ? "Staff" : "Member"}
                                                </span>
                                            </td>
                                            <td>
                                                <span
                                                    className={`badge ${
                                                        u.is_active
                                                            ? "badge-positive"
                                                            : "badge-negative"
                                                    }`}
                                                >
                                                    <span className="badge-dot" />
                                                    {u.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() =>
                                                            updateUser(u.id, {
                                                                is_staff: !u.is_staff,
                                                            })
                                                        }
                                                    >
                                                        {u.is_staff ? "Demote" : "Make staff"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`btn btn-sm ${
                                                            u.is_active
                                                                ? "btn-danger"
                                                                : "btn-secondary"
                                                        }`}
                                                        onClick={() =>
                                                            updateUser(u.id, {
                                                                is_active: !u.is_active,
                                                            })
                                                        }
                                                    >
                                                        {u.is_active ? "Deactivate" : "Activate"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => {
                                                            setError("");
                                                            setSelectedUser(u);
                                                        }}
                                                    >
                                                        <KeyRound size={13} strokeWidth={1.75} />
                                                        <span>Set password</span>
                                                    </button>

                                                    <Link
                                                        to={`/admin/users/${u.id}`}
                                                        className="btn btn-ghost btn-sm"
                                                    >
                                                        Inspect
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedUser && (
                <SetPasswordModal
                    key={selectedUser.id}
                    user={selectedUser}
                    onClose={() => setSelectedUser(null)}
                    onSuccess={handlePasswordUpdated}
                />
            )}
        </div>
    );
}

export default AdminUsers;
