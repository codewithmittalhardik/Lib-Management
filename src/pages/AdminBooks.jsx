import { useCallback, useEffect, useRef, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Download,
    Image as ImageIcon,
    Loader2,
    Pencil,
    Plus,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import api from "../services/api";
import BookCover from "../components/BookCover";
import ConfirmDialog from "../components/ConfirmDialog";
import { formatApiError, formatPrice, resolveMediaUrl } from "../utils/format";
import "../styles/Admin.css";

function AdminBooks() {
    const [title, setTitle] = useState("");
    const [author, setAuthor] = useState("");
    const [desc, setDesc] = useState("");
    const [price, setPrice] = useState("");
    const [date, setDate] = useState("");
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState("");
    const [removeCover, setRemoveCover] = useState(false);

    const [books, setBooks] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const coverInputRef = useRef(null);

    const getBooks = useCallback(async () => {
        try {
            setError("");
            const res = await api.get("books/");

            if (Array.isArray(res.data)) {
                setBooks(res.data);
            } else {
                setBooks(res.data.results || []);
            }
        } catch {
            setError("Unable to load books");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        getBooks();
    }, [getBooks]);

    const resetForm = () => {
        setEditId(null);
        setTitle("");
        setAuthor("");
        setDesc("");
        setPrice("");
        setDate("");
        setCoverFile(null);
        setCoverPreview("");
        setRemoveCover(false);
        if (coverInputRef.current) coverInputRef.current.value = "";
        setShowForm(false);
    };

    const handleCoverChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setCoverFile(file);
            setCoverPreview(URL.createObjectURL(file));
            setRemoveCover(false);
        }
    };

    const handleClearCover = () => {
        setCoverFile(null);
        setCoverPreview("");
        setRemoveCover(Boolean(editId));
        if (coverInputRef.current) coverInputRef.current.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setSaving(true);

        let payload;
        if (coverFile instanceof File) {
            const data = new FormData();
            data.append("title", title);
            data.append("author", author);
            data.append("description", desc);
            data.append("price", price);
            data.append("published_date", date);
            data.append("image", coverFile);
            payload = data;
        } else {
            payload = {
                title,
                author,
                description: desc,
                price,
                published_date: date,
                ...(editId && removeCover ? { image: null } : {}),
            };
        }

        try {
            if (editId) {
                await api.patch(`books/${editId}/`, payload);
                setMessage("Book updated");
            } else {
                await api.post("books/", payload);
                setMessage("Book added");
            }

            resetForm();
            await getBooks();
        } catch (err) {
            setError(
                formatApiError(
                    err,
                    editId ? "Unable to update book" : "Unable to add book"
                )
            );
        } finally {
            setSaving(false);
        }
    };

    const editBook = (b) => {
        setEditId(b.id);
        setTitle(b.title || "");
        setAuthor(b.author || "");
        setDesc(b.description || "");
        setPrice(b.price ?? "");
        setDate(b.published_date || "");
        setCoverFile(null);
        setCoverPreview(resolveMediaUrl(b.image || b.cover || b.cover_image));
        setRemoveCover(false);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        setError("");
        setMessage("");

        try {
            await api.delete(`books/${deleteTarget.id}/`);
            setMessage("Book deleted");
            setDeleteTarget(null);
            await getBooks();
        } catch (err) {
            setError(formatApiError(err, "Unable to delete book"));
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    const changeAvailability = async (b) => {
        setError("");
        try {
            await api.patch(`books/${b.id}/`, {
                is_available: !b.is_available,
            });
            await getBooks();
        } catch (err) {
            setError(formatApiError(err, "Unable to update availability"));
        }
    };

    const exportCSV = () => {
        const head = [
            "ID",
            "Title",
            "Author",
            "Description",
            "Price",
            "Published Date",
            "Available",
        ];

        const rows = books.map((b) => [
            b.id,
            b.title,
            b.author,
            b.description,
            b.price,
            b.published_date,
            b.is_available ? "Yes" : "No",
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
        link.download = "books.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-state">
                    <Loader2 size={16} strokeWidth={1.5} className="spin" />
                    <span>Loading inventory...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Inventory</h1>
                    <p className="page-subtitle">
                        <span className="mono">{books.length}</span> books in catalog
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

                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            if (showForm && !editId) {
                                setShowForm(false);
                            } else {
                                setEditId(null);
                                setTitle("");
                                setAuthor("");
                                setDesc("");
                                setPrice("");
                                setDate("");
                                setCoverFile(null);
                                setCoverPreview("");
                                setRemoveCover(false);
                                if (coverInputRef.current) coverInputRef.current.value = "";
                                setShowForm(true);
                            }
                        }}
                    >
                        <Plus size={16} strokeWidth={1.5} />
                        <span>{showForm && !editId ? "Close form" : "Add book"}</span>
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

            {showForm && (
                <form className="surface-card admin-book-form" onSubmit={handleSubmit}>
                    <div
                        className="section-header-row"
                        style={{ marginBottom: "16px" }}
                    >
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            {editId ? `Edit book #${editId}` : "Add new book"}
                        </h2>
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={resetForm}
                            aria-label="Close form"
                        >
                            <X size={16} strokeWidth={1.5} />
                        </button>
                    </div>

                    <div className="admin-form-grid">
                        <div className="field">
                            <label className="field-label" htmlFor="adm-title">
                                Title
                            </label>
                            <input
                                id="adm-title"
                                className="input"
                                type="text"
                                placeholder="Book title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="adm-author">
                                Author
                            </label>
                            <input
                                id="adm-author"
                                className="input"
                                type="text"
                                placeholder="Author"
                                value={author}
                                onChange={(e) => setAuthor(e.target.value)}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="adm-price">
                                Price (₹)
                            </label>
                            <input
                                id="adm-price"
                                className="input mono"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="adm-date">
                                Published date
                            </label>
                            <input
                                id="adm-date"
                                className="input mono"
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="field admin-form-full">
                            <label className="field-label">Book cover image</label>
                            <div className="book-cover-upload-row">
                                {coverPreview ? (
                                    <img
                                        src={coverPreview}
                                        alt="Cover preview"
                                        className="book-cover-preview"
                                    />
                                ) : (
                                    <span className="book-cover-placeholder" aria-hidden="true">
                                        <ImageIcon size={18} strokeWidth={1.5} />
                                    </span>
                                )}

                                <div className="book-cover-upload-actions">
                                    <label className="btn btn-secondary btn-sm profile-upload-btn">
                                        <Upload size={14} strokeWidth={1.5} />
                                        <span>
                                            {coverFile ? coverFile.name : "Choose image"}
                                        </span>
                                        <input
                                            ref={coverInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleCoverChange}
                                            hidden
                                        />
                                    </label>

                                    {coverPreview && (
                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm"
                                            onClick={handleClearCover}
                                        >
                                            <Trash2 size={14} strokeWidth={1.5} />
                                            <span>Remove</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="field admin-form-full">
                            <label className="field-label" htmlFor="adm-desc">
                                Description
                            </label>
                            <textarea
                                id="adm-desc"
                                className="textarea"
                                placeholder="Description"
                                value={desc}
                                onChange={(e) => setDesc(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="admin-form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editId
                                  ? "Update book"
                                  : "Add book"}
                        </button>
                    </div>
                </form>
            )}

            <div className="table-card">
                <div className="table-scroll">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Author</th>
                                <th className="cell-num">Price</th>
                                <th>Availability</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {books.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="table-empty">
                                        No books found
                                    </td>
                                </tr>
                            ) : (
                                books.map((b, idx) => (
                                    <tr key={b.id}>
                                        <td className="cell-mono">#{b.id}</td>
                                        <td>
                                            <div className="admin-book-cell">
                                                <BookCover
                                                    src={b.image || b.cover || b.cover_image}
                                                    title={b.title}
                                                    index={idx}
                                                    className="admin-book-thumb"
                                                />
                                                <span>{b.title}</span>
                                            </div>
                                        </td>
                                        <td className="cell-muted">{b.author}</td>
                                        <td className="cell-num">{formatPrice(b.price)}</td>
                                        <td>
                                            <div className="table-actions">
                                                <span
                                                    className={`badge ${
                                                        b.is_available
                                                            ? "badge-positive"
                                                            : "badge-negative"
                                                    }`}
                                                >
                                                    <span className="badge-dot" />
                                                    {b.is_available ? "Available" : "Out"}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="btn btn-ghost btn-sm"
                                                    onClick={() => changeAvailability(b)}
                                                >
                                                    Toggle
                                                </button>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    type="button"
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => editBook(b)}
                                                >
                                                    <Pencil size={14} strokeWidth={1.5} />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => setDeleteTarget(b)}
                                                    aria-label={`Delete ${b.title}`}
                                                >
                                                    <Trash2 size={14} strokeWidth={1.5} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete book"
                description={
                    deleteTarget
                        ? `Remove "${deleteTarget.title}" from inventory? This action cannot be undone.`
                        : ""
                }
                confirmLabel="Delete book"
                danger
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default AdminBooks;
