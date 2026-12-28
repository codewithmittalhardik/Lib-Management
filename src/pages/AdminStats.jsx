import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    AlertCircle,
    BookCheck,
    BookOpen,
    CheckCircle2,
    RefreshCw,
    Repeat,
    Search,
    Users,
} from "lucide-react";
import api from "../services/api";
import {
    ActiveLoansHighlightCard,
    BarActivityChart,
    DonutSplitChart,
    KpiCard,
    RankedBooksCard,
} from "../components/AnalyticsWidgets";
import { formatDate } from "../utils/format";
import "../styles/Admin.css";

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

function AdminStats() {
    const [stats, setStats] = useState({});
    const [allRecords, setAllRecords] = useState([]);
    const [recentUsers, setRecentUsers] = useState([]);
    const [userSearch, setUserSearch] = useState("");
    const [chartMode, setChartMode] = useState("week");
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
            setAllRecords(list);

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
                setSuccess("Reports refreshed");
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
    const totalUsers = stats.total_users || 0;
    const totalRecords = borrowed + returned;

    const availablePer = total ? Math.round((available / total) * 100) : 0;
    const returnedPer = totalRecords ? Math.round((returned / totalRecords) * 100) : 0;

    const bars = useMemo(
        () => (chartMode === "week" ? buildWeekdayBars(allRecords) : buildMonthBars(allRecords)),
        [chartMode, allRecords]
    );

    const peakBar = bars.reduce(
        (best, b) => (b.value > best.value ? b : best),
        { label: "—", value: 0 }
    );

    // Aggregate top borrowed books from borrow records
    const topBooks = useMemo(() => {
        const counts = new Map();
        allRecords.forEach((r) => {
            const key = r.book_title || `Book #${r.book}`;
            const existing = counts.get(key) || {
                id: r.book,
                title: key,
                subtitle: `Book ID #${r.book}`,
                count: 0,
                active: 0,
            };
            existing.count += 1;
            if (r.status === "borrowed") existing.active += 1;
            counts.set(key, existing);
        });

        return Array.from(counts.values())
            .sort((a, b) => b.count - a.count)
            .slice(0, 5)
            .map((item) => ({
                id: item.id,
                title: item.title,
                subtitle: item.subtitle,
                tag: item.active > 0 ? `${item.active} active` : "Returned",
                metric: item.count,
                displayMetric: `${item.count}`,
            }));
    }, [allRecords]);

    const nextDue = allRecords
        .filter((r) => r.status === "borrowed" && r.due_date)
        .map((r) => r.due_date)
        .sort()[0];

    return (
        <section aria-label="Library reports">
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
                        strokeWidth={1.75}
                        className={loading ? "spin" : ""}
                    />
                    <span>{loading ? "Refreshing..." : "Refresh"}</span>
                </button>
            </div>

            {success && (
                <div className="banner banner-success">
                    <span className="banner-content">
                        <CheckCircle2 size={16} strokeWidth={1.75} />
                        {success}
                    </span>
                </div>
            )}

            {error && (
                <div className="banner banner-error">
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.75} />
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
                <KpiCard
                    featured
                    icon={Repeat}
                    badge={`${borrowed} active`}
                    label="Borrowed Books"
                    value={borrowed}
                    sub="Currently borrowed by members"
                    points={[2, 3, 4, 3, 5, 6, Math.max(borrowed, 2)]}
                />

                <KpiCard
                    icon={Users}
                    badge="Members"
                    badgeTone="positive"
                    label="Registered Users"
                    value={totalUsers}
                    sub="Active library accounts"
                    sparkColor="blue"
                    points={[2, 3, 4, 4, 5, 6, Math.max(totalUsers, 3)]}
                />

                <KpiCard
                    icon={BookOpen}
                    badge={`${availablePer}% avail`}
                    badgeTone="neutral"
                    label="Total Collection"
                    value={total}
                    sub={`${available} available now`}
                    sparkColor="amber"
                    points={[4, 5, 5, 6, 7, 7, Math.max(total, 4)]}
                />

                <KpiCard
                    icon={BookCheck}
                    badge={`${returnedPer}% rate`}
                    badgeTone="positive"
                    label="Returned Books"
                    value={returned}
                    sub={`${totalRecords} total borrow records`}
                    sparkColor="violet"
                    points={[1, 2, 3, 4, 5, 5, Math.max(returned, 2)]}
                />
            </div>

            <div className="dashboard-main-grid">
                <BarActivityChart
                    title="Borrowing Activity"
                    subtitle={`Volume across ${allRecords.length} borrow records`}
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
                    title="Collection Breakdown"
                    subtitle="Book & borrow status"
                    badge={`${availablePer}% available`}
                    centerLabel="Catalog & Borrows"
                    centerValue={total}
                    segments={[
                        { label: "Available Books", value: available, color: "#587897" },
                        { label: "Borrowed Books", value: borrowed, color: "#0ea5e9" },
                        { label: "Returned Books", value: returned, color: "#6366f1" },
                    ]}
                />
            </div>

            <div className="dashboard-main-grid">
                <RankedBooksCard
                    title="Most Borrowed Titles"
                    subtitle="Top titles ranked by borrow count"
                    linkTo="/admin/books"
                    linkLabel="Manage inventory"
                    items={topBooks}
                />

                <ActiveLoansHighlightCard
                    title="Borrowed Books"
                    subtitle={`${borrowed} books currently borrowed`}
                    activeCount={borrowed}
                    totalCount={totalRecords}
                    nextDue={nextDue ? formatDate(nextDue) : ""}
                    linkTo="/admin/borrow"
                    linkLabel="Open borrow records"
                />
            </div>

            <div className="table-card" style={{ marginBottom: "20px" }}>
                <div className="card-header-bar">
                    <div>
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            Recent registrations
                        </h2>
                        <p className="section-caption">Latest 5 member accounts</p>
                    </div>

                    <div className="input-with-icon">
                        <Search size={15} strokeWidth={1.75} />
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
