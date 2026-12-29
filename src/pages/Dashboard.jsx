import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertCircle,
    BookCheck,
    BookOpen,
    Library,
    Loader2,
    Plus,
    Repeat,
} from "lucide-react";
import api from "../services/api";
import {
    ActiveLoansHighlightCard,
    BarActivityChart,
    DonutSplitChart,
    KpiCard,
    RankedBooksCard,
} from "../components/AnalyticsWidgets";
import { formatDate, formatPrice } from "../utils/format";
import "../styles/Dashboard.css";

function buildWeekdayBars(records) {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = new Array(7).fill(0);

    records.forEach((r) => {
        if (!r.borrow_date) return;
        const d = new Date(r.borrow_date);
        if (Number.isNaN(d.getTime())) return;
        const idx = (d.getDay() + 6) % 7;
        counts[idx] += 1;
    });

    const max = Math.max(...counts, 0);
    return days.map((label, idx) => ({
        label,
        value: counts[idx],
        isPeak: max > 0 && counts[idx] === max,
    }));
}

function buildMonthBars(records) {
    const map = new Map();
    records.forEach((r) => {
        if (!r.borrow_date) return;
        const key = String(r.borrow_date).slice(0, 7);
        map.set(key, (map.get(key) || 0) + 1);
    });

    if (map.size === 0) {
        return [
            { label: "Jan", value: 0, isPeak: false },
            { label: "Feb", value: 0, isPeak: false },
            { label: "Mar", value: 0, isPeak: false },
            { label: "Apr", value: 0, isPeak: false },
            { label: "May", value: 0, isPeak: false },
            { label: "Jun", value: 0, isPeak: false },
        ];
    }

    const entries = Array.from(map.entries()).slice(-6);
    const max = Math.max(...entries.map(([, v]) => v), 0);

    return entries.map(([label, value]) => ({
        label,
        value,
        isPeak: max > 0 && value === max,
    }));
}

function Dashboard() {
    const [total, setTotal] = useState(0);
    const [available, setAvailable] = useState(0);
    const [borrowed, setBorrowed] = useState(0);
    const [booksList, setBooksList] = useState([]);
    const [records, setRecords] = useState([]);
    const [user, setUser] = useState(null);
    const [chartMode, setChartMode] = useState("week");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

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

                const booksData = res[0].data;
                const availData = res[1].data;
                const borData = res[2].data;

                const allBooks = Array.isArray(booksData)
                    ? booksData
                    : booksData.results || [];
                const borrowList = Array.isArray(borData)
                    ? borData
                    : borData.results || [];

                setTotal(booksData.count ?? allBooks.length ?? 0);
                setAvailable(
                    availData.count ?? availData.length ?? availData.results?.length ?? 0
                );
                setBorrowed(borData.count ?? borrowList.length ?? 0);
                setBooksList(allBooks.slice(0, 5));
                setRecords(borrowList);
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

    const bars = useMemo(
        () => (chartMode === "week" ? buildWeekdayBars(records) : buildMonthBars(records)),
        [chartMode, records]
    );

    if (loading) {
        return (
            <div className="page-container">
                <div className="loading-state">
                    <Loader2 size={16} strokeWidth={1.75} className="spin" />
                    <span>Loading library overview...</span>
                </div>
            </div>
        );
    }

    const username = user?.user?.username || "Member";
    const activeLoans = records.filter((r) => r.status === "borrowed");
    const returnedLoans = records.filter((r) => r.status === "returned");
    const unavailableCount = Math.max(total - available, 0);
    const availRatio = total > 0 ? Math.round((available / total) * 100) : 0;

    const nextDue = activeLoans
        .map((r) => r.due_date)
        .filter(Boolean)
        .sort()[0];

    const peakBar = bars.reduce(
        (best, b) => (b.value > best.value ? b : best),
        { label: "—", value: 0 }
    );

    const rankedBooks = booksList.map((book) => ({
        id: book.id,
        title: book.title,
        subtitle: book.author,
        image: book.image || book.cover || book.cover_image,
        tag: book.is_available ? "Available" : "Borrowed",
        metric: Number(book.price) || 1,
        displayMetric: formatPrice(book.price),
    }));

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Library Overview</h1>
                    <p className="page-subtitle">
                        Signed in as <span className="mono">{username}</span> ·{" "}
                        <span className="mono">{available}</span> books available to borrow
                    </p>
                </div>

                <div className="page-actions">
                    <Link to="/books" className="btn btn-secondary">
                        Browse catalog
                    </Link>
                    <Link to="/borrow" className="btn btn-primary">
                        <Plus size={15} strokeWidth={2} />
                        <span>Borrow book</span>
                    </Link>
                </div>
            </header>

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.75} />
                        {error}
                    </span>
                </div>
            )}

            <section className="stat-grid" aria-label="Library metrics">
                <KpiCard
                    featured
                    icon={Repeat}
                    badge={`${activeLoans.length} active`}
                    label="Borrowed Books"
                    value={activeLoans.length}
                    sub="Currently borrowed"
                    points={[2, 4, 3, 5, 4, 6, Math.max(activeLoans.length, 2)]}
                />

                <KpiCard
                    icon={BookOpen}
                    badge={`${availRatio}% ready`}
                    badgeTone="positive"
                    label="Available Books"
                    value={available}
                    sub="Ready to borrow"
                    sparkColor="blue"
                    points={[3, 4, 5, 4, 6, 7, Math.max(available, 3)]}
                />

                <KpiCard
                    icon={Library}
                    badge="Catalog"
                    badgeTone="neutral"
                    label="Total Collection"
                    value={total}
                    sub="Indexed titles"
                    sparkColor="amber"
                    points={[4, 5, 5, 6, 6, 7, Math.max(total, 4)]}
                />

                <KpiCard
                    icon={BookCheck}
                    badge={`${borrowed} total`}
                    badgeTone="positive"
                    label="Returned Books"
                    value={returnedLoans.length}
                    sub="Completed returns"
                    sparkColor="violet"
                    points={[1, 2, 3, 4, 4, 5, Math.max(returnedLoans.length, 2)]}
                />
            </section>

            <section className="dashboard-main-grid">
                <BarActivityChart
                    title="Borrowing Activity"
                    subtitle={`Across ${records.length} borrow records`}
                    peakLabel={
                        peakBar.value > 0
                            ? `Peak: ${peakBar.label} (${peakBar.value})`
                            : "No borrows yet"
                    }
                    bars={bars}
                    mode={chartMode}
                    onModeChange={setChartMode}
                />

                <DonutSplitChart
                    title="Collection Status"
                    subtitle="Book & borrow status"
                    badge={`${availRatio}% available`}
                    centerLabel="Total Titles"
                    centerValue={total}
                    segments={[
                        { label: "Available", value: available, color: "#0f766e" },
                        { label: "Borrowed", value: unavailableCount, color: "#2563eb" },
                        { label: "Returned Books", value: returnedLoans.length, color: "#0ea5e9" },
                    ]}
                />
            </section>

            <section className="dashboard-main-grid" style={{ marginBottom: 0 }}>
                <RankedBooksCard
                    title="Catalog Highlights"
                    subtitle="Titles indexed in the collection"
                    linkTo="/books"
                    linkLabel="View all"
                    items={rankedBooks}
                />

                <ActiveLoansHighlightCard
                    title="Borrowed Books"
                    subtitle={`${activeLoans.length} currently borrowed`}
                    activeCount={activeLoans.length}
                    totalCount={records.length}
                    nextDue={nextDue ? formatDate(nextDue) : ""}
                    linkTo="/borrow"
                    linkLabel="Manage borrowed books"
                />
            </section>
        </div>
    );
}

export default Dashboard;
