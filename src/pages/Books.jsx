import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    AlertCircle,
    Eye,
    Image as ImageIcon,
    Pencil,
    Plus,
    Repeat,
    Search,
    Trash2,
    Upload,
    X,
} from "lucide-react";
import api from "../services/api";
import BookCover from "../components/BookCover";
import ConfirmDialog from "../components/ConfirmDialog";
import {
    formatApiError,
    formatDate,
    formatPrice,
    resolveMediaUrl,
} from "../utils/format";
import "../styles/Books.css";

const EMPTY_FORM = {
    title: "",
    author: "",
    description: "",
    price: "",
    published_date: "",
    is_available: true,
};

function Books() {
    const isStaff = localStorage.getItem("is_staff") === "true";
    const [searchParams] = useSearchParams();
    const urlSearch = searchParams.get("search") || "";

    const [books, setBooks] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState("");
    const [removeCover, setRemoveCover] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const coverInputRef = useRef(null);

    const [search, setSearch] = useState(urlSearch);
    const [available, setAvailable] = useState("all");
    const [ordering, setOrdering] = useState("");
    const [page, setPage] = useState(1);

    const [count, setCount] = useState(0);
    const [next, setNext] = useState(null);
    const [previous, setPrevious] = useState(null);

    const [selected, setSelected] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const getBooks = useCallback(async () => {
        try {
            setError("");

            const params = { page };

            if (search.trim()) {
                params.search = search.trim();
            }

            if (available !== "all") {
                params.is_available = available;
            }

            if (ordering) {
                params.ordering = ordering;
            }

            const res = await api.get("books/", { params });
            const data = res.data;

            if (Array.isArray(data)) {
                setBooks(data);
                setCount(data.length);
                setNext(null);
                setPrevious(null);
            } else {
                setBooks(data.results || []);
                setCount(data.count || 0);
                setNext(data.next);
                setPrevious(data.previous);
            }
        } catch {
            setError("Unable to load catalog");
        }
    }, [page, search, available, ordering]);

    useEffect(() => {
        setSearch(urlSearch);
        setPage(1);
    }, [urlSearch]);

    useEffect(() => {
        getBooks();
    }, [getBooks]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm({
            ...form,
            [name]: type === "checkbox" ? checked : value,
        });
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

    const resetEditor = () => {
        setEditId(null);
        setForm(EMPTY_FORM);
        setCoverFile(null);
        setCoverPreview("");
        setRemoveCover(false);
        if (coverInputRef.current) coverInputRef.current.value = "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            let payload;
            if (coverFile instanceof File) {
                const data = new FormData();
                data.append("title", form.title);
                data.append("author", form.author);
                data.append("description", form.description);
                data.append("price", form.price);
                data.append("published_date", form.published_date);
                data.append("is_available", String(form.is_available));
                data.append("image", coverFile);
                payload = data;
            } else {
                payload = {
                    ...form,
                    ...(editId && removeCover ? { image: null } : {}),
                };
            }

            if (editId) {
                await api.patch(`books/${editId}/`, payload);
            } else {
                await api.post("books/", payload);
            }

            resetEditor();
            setShowForm(false);
            await getBooks();
        } catch (err) {
            setError(formatApiError(err, "Unable to save book"));
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (book) => {
        setEditId(book.id);
        setForm({
            title: book.title || "",
            author: book.author || "",
            description: book.description || "",
            price: book.price ?? "",
            published_date: book.published_date || "",
            is_available: Boolean(book.is_available),
        });
        setCoverFile(null);
        setCoverPreview(resolveMediaUrl(book.image || book.cover || book.cover_image));
        setRemoveCover(false);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);

        try {
            await api.delete(`books/${deleteTarget.id}/`);
            setDeleteTarget(null);
            await getBooks();
        } catch {
            setError("Unable to delete book. Check your permissions.");
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    const handleDetails = async (id) => {
        try {
            const res = await api.get(`books/${id}/`);
            setSelected(res.data);
        } catch {
            setError("Unable to load book details");
        }
    };

    const cancelEdit = () => {
        resetEditor();
        setShowForm(false);
    };

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Catalog</h1>
                    <p className="page-subtitle">
                        <span className="mono">{count}</span> titles indexed
                    </p>
                </div>

                {isStaff && (
                    <div className="page-actions">
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => {
                                if (showForm && !editId) {
                                    setShowForm(false);
                                } else {
                                    resetEditor();
                                    setShowForm(true);
                                }
                            }}
                        >
                            <Plus size={16} strokeWidth={1.5} />
                            <span>{showForm && !editId ? "Close form" : "Add book"}</span>
                        </button>
                    </div>
                )}
            </header>

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.5} />
                        {error}
                    </span>
                </div>
            )}

            {isStaff && showForm && (
                <form className="surface-card book-editor-card" onSubmit={handleSubmit}>
                    <div className="book-editor-header">
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            {editId ? `Edit book #${editId}` : "Add catalog entry"}
                        </h2>
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={cancelEdit}
                            aria-label="Close form"
                        >
                            <X size={16} strokeWidth={1.5} />
                        </button>
                    </div>

                    <div className="book-editor-grid">
                        <div className="field">
                            <label className="field-label" htmlFor="book-title">
                                Title
                            </label>
                            <input
                                id="book-title"
                                className="input"
                                type="text"
                                name="title"
                                placeholder="Designing Data-Intensive Applications"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="book-author">
                                Author
                            </label>
                            <input
                                id="book-author"
                                className="input"
                                type="text"
                                name="author"
                                placeholder="Martin Kleppmann"
                                value={form.author}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="book-price">
                                Price (₹)
                            </label>
                            <input
                                id="book-price"
                                className="input mono"
                                type="number"
                                name="price"
                                placeholder="0.00"
                                min="0"
                                step="0.01"
                                value={form.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="book-published">
                                Published date
                            </label>
                            <input
                                id="book-published"
                                className="input mono"
                                type="date"
                                name="published_date"
                                value={form.published_date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="field book-editor-full">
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

                        <div className="field book-editor-full">
                            <label className="field-label" htmlFor="book-desc">
                                Description
                            </label>
                            <textarea
                                id="book-desc"
                                className="textarea"
                                name="description"
                                placeholder="Summary or catalog notes"
                                value={form.description}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="book-editor-footer">
                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                name="is_available"
                                checked={form.is_available}
                                onChange={handleChange}
                            />
                            <span>Available for borrowing</span>
                        </label>

                        <div className="book-editor-buttons">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={cancelEdit}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading
                                    ? "Saving..."
                                    : editId
                                      ? "Update book"
                                      : "Save book"}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div className="toolbar">
                <div className="input-with-icon toolbar-grow">
                    <Search size={16} strokeWidth={1.5} />
                    <input
                        className="input"
                        type="text"
                        placeholder="Search by title or author"
                        value={search}
                        onChange={(e) => {
                            setPage(1);
                            setSearch(e.target.value);
                        }}
                    />
                </div>

                <select
                    className="select toolbar-select"
                    value={available}
                    onChange={(e) => {
                        setPage(1);
                        setAvailable(e.target.value);
                    }}
                    aria-label="Filter availability"
                >
                    <option value="all">All availability</option>
                    <option value="true">Available</option>
                    <option value="false">Unavailable</option>
                </select>

                <select
                    className="select toolbar-select"
                    value={ordering}
                    onChange={(e) => {
                        setPage(1);
                        setOrdering(e.target.value);
                    }}
                    aria-label="Sort catalog"
                >
                    <option value="">Default order</option>
                    <option value="title">Title A–Z</option>
                    <option value="-title">Title Z–A</option>
                    <option value="price">Price low to high</option>
                    <option value="-price">Price high to low</option>
                </select>
            </div>

            {books.length === 0 ? (
                <div className="surface-card table-empty">
                    No catalog entries match the current filters
                </div>
            ) : (
                <div className="books-grid">
                    {books.map((book, idx) => (
                        <article className="book-card" key={book.id}>
                            <div className="book-card-header">
                                <BookCover
                                    src={book.image || book.cover || book.cover_image}
                                    title={book.title}
                                    index={idx}
                                    className="book-card-spine"
                                />
                                <div className="book-card-top">
                                    <div style={{ minWidth: 0 }}>
                                        <h3 className="book-card-title">{book.title}</h3>
                                        <p className="book-card-author">{book.author}</p>
                                    </div>
                                    <span
                                        className={`badge ${
                                            book.is_available
                                                ? "badge-positive"
                                                : "badge-negative"
                                        }`}
                                    >
                                        <span className="badge-dot" />
                                        {book.is_available ? "Available" : "Out"}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <div className="book-card-meta">
                                    <span className="mono">#{book.id}</span>
                                    <span className="mono">{formatPrice(book.price)}</span>
                                </div>

                                <div className="book-card-actions" style={{ marginTop: "12px" }}>
                                    <button
                                        type="button"
                                        className="btn btn-secondary btn-sm"
                                        onClick={() => handleDetails(book.id)}
                                    >
                                        <Eye size={14} strokeWidth={1.5} />
                                        <span>Inspect</span>
                                    </button>
                                    {book.is_available && !isStaff && (
                                        <Link
                                            to={`/borrow?book=${book.id}`}
                                            className="btn btn-primary btn-sm"
                                        >
                                            <Repeat size={14} strokeWidth={1.5} />
                                            <span>Borrow</span>
                                        </Link>
                                    )}
                                    {isStaff && (
                                        <>
                                            <button
                                                type="button"
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => handleEdit(book)}
                                            >
                                                <Pencil size={14} strokeWidth={1.5} />
                                                <span>Edit</span>
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-danger btn-sm"
                                                onClick={() => setDeleteTarget(book)}
                                                aria-label={`Delete ${book.title}`}
                                            >
                                                <Trash2 size={14} strokeWidth={1.5} />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <div className="pagination-bar books-pagination">
                <span className="mono">
                    Page {page} · {count} total
                </span>
                <div className="pagination-controls">
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={!previous}
                        onClick={() => setPage(page - 1)}
                    >
                        Previous
                    </button>
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={!next}
                        onClick={() => setPage(page + 1)}
                    >
                        Next
                    </button>
                </div>
            </div>

            {selected && (
                <div
                    className="detail-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="book-detail-title"
                >
                    <div className="detail-modal">
                        <div className="detail-modal-header">
                            <div className="detail-modal-title-row">
                                <BookCover
                                    src={
                                        selected.image ||
                                        selected.cover ||
                                        selected.cover_image
                                    }
                                    title={selected.title}
                                    index={0}
                                    className="detail-modal-cover"
                                />
                                <div>
                                    <h2 id="book-detail-title" className="detail-modal-title">
                                        {selected.title}
                                    </h2>
                                    <p className="detail-modal-subtitle">{selected.author}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => setSelected(null)}
                                aria-label="Close details"
                            >
                                <X size={16} strokeWidth={1.5} />
                            </button>
                        </div>

                        <div className="detail-rows">
                            <div className="detail-kv">
                                <div className="detail-k">Catalog ID</div>
                                <div className="detail-v mono">#{selected.id}</div>
                            </div>
                            <div className="detail-kv">
                                <div className="detail-k">Status</div>
                                <div className="detail-v">
                                    <span
                                        className={`badge ${
                                            selected.is_available
                                                ? "badge-positive"
                                                : "badge-negative"
                                        }`}
                                    >
                                        <span className="badge-dot" />
                                        {selected.is_available ? "Available" : "Unavailable"}
                                    </span>
                                </div>
                            </div>
                            <div className="detail-kv">
                                <div className="detail-k">Price</div>
                                <div className="detail-v mono">
                                    {formatPrice(selected.price)}
                                </div>
                            </div>
                            <div className="detail-kv">
                                <div className="detail-k">Published</div>
                                <div className="detail-v mono">
                                    {formatDate(selected.published_date)}
                                </div>
                            </div>
                        </div>

                        <div className="detail-description">
                            {selected.description || "No description provided"}
                        </div>
                    </div>
                </div>
            )}

            {isStaff && (
                <ConfirmDialog
                    open={Boolean(deleteTarget)}
                    title="Delete catalog entry"
                    description={
                        deleteTarget
                            ? `Remove "${deleteTarget.title}" from the catalog? This action cannot be undone.`
                            : ""
                    }
                    confirmLabel="Delete book"
                    danger
                    loading={deleting}
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default Books;
