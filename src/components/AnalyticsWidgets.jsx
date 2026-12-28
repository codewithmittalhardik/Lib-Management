import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import BookCover from "./BookCover";

const SPARK_COLORS = {
    white: { stroke: "rgba(255,255,255,0.88)", fill: "rgba(255,255,255,0.2)" },
    blue: { stroke: "#0ea5e9", fill: "rgba(14,165,233,0.14)" },
    amber: { stroke: "#587897", fill: "rgba(88,120,151,0.14)" },
    violet: { stroke: "#6366f1", fill: "rgba(99,102,241,0.14)" },
    orange: { stroke: "#587897", fill: "rgba(88,120,151,0.14)" },
};

function buildSparkPath(values) {
    const pts = values && values.length >= 2 ? values : [3, 5, 4, 6, 5, 7, 8];
    const max = Math.max(...pts, 1);
    const min = Math.min(...pts, 0);
    const range = max - min || 1;
    const width = 220;
    const height = 36;
    const step = width / (pts.length - 1);

    const coords = pts.map((v, i) => {
        const x = i * step;
        const norm = (v - min) / range;
        const y = height - 6 - norm * (height - 14);
        return [x, y];
    });

    const line = coords
        .map(([x, y], idx) => `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`)
        .join(" ");

    const area = `${line} L ${width} ${height} L 0 ${height} Z`;
    return { line, area };
}

export function KpiCard({
    featured = false,
    icon: Icon,
    badge,
    badgeTone = "neutral",
    label,
    value,
    sub,
    sparkColor = "blue",
    points,
}) {
    const palette = featured ? SPARK_COLORS.white : SPARK_COLORS[sparkColor] || SPARK_COLORS.blue;
    const { line, area } = buildSparkPath(points);

    const pillClass =
        badgeTone === "positive"
            ? "kpi-pill kpi-pill-positive"
            : badgeTone === "negative"
              ? "kpi-pill kpi-pill-negative"
              : "kpi-pill kpi-pill-neutral";

    return (
        <article className={`kpi-card ${featured ? "is-featured" : ""}`}>
            <div>
                <div className="kpi-card-head">
                    <span className="kpi-icon-box" aria-hidden="true">
                        {Icon && <Icon size={16} strokeWidth={1.75} />}
                    </span>
                    {badge && <span className={pillClass}>{badge}</span>}
                </div>

                <div className="kpi-body">
                    <div className="kpi-label">{label}</div>
                    <div className="kpi-value">{value}</div>
                    {sub && <div className="kpi-sub">{sub}</div>}
                </div>
            </div>

            <svg
                className="kpi-sparkline"
                viewBox="0 0 220 36"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path d={area} fill={palette.fill} />
                <path
                    d={line}
                    fill="none"
                    stroke={palette.stroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </article>
    );
}

export function BarActivityChart({
    title,
    subtitle,
    peakLabel,
    bars,
    mode,
    onModeChange,
}) {
    const maxVal = Math.max(...bars.map((b) => b.value), 1);

    return (
        <section className="surface-card chart-panel">
            <div className="chart-panel-header">
                <div>
                    <div className="chart-title-row">
                        <h2 className="section-heading" style={{ marginBottom: 0 }}>
                            {title}
                        </h2>
                        {peakLabel && (
                            <span className="peak-chip">{peakLabel}</span>
                        )}
                    </div>
                    <p className="section-caption">{subtitle}</p>
                </div>

                {onModeChange && (
                    <div className="segmented-tabs" role="tablist" aria-label="Chart range">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === "week"}
                            className={`segmented-tab ${mode === "week" ? "is-active" : ""}`}
                            onClick={() => onModeChange("week")}
                        >
                            Weekday
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === "month"}
                            className={`segmented-tab ${mode === "month" ? "is-active" : ""}`}
                            onClick={() => onModeChange("month")}
                        >
                            Month
                        </button>
                    </div>
                )}
            </div>

            <div className="bar-chart-area">
                <div className="bar-grid-lines" aria-hidden="true">
                    <span className="bar-grid-line">
                        <span className="bar-grid-tick mono">{maxVal}</span>
                    </span>
                    <span className="bar-grid-line">
                        <span className="bar-grid-tick mono">{Math.round(maxVal * 0.5)}</span>
                    </span>
                    <span className="bar-grid-line">
                        <span className="bar-grid-tick mono">0</span>
                    </span>
                </div>

                <div className="bar-columns">
                    {bars.map((b) => {
                        const pct = maxVal > 0 ? Math.max((b.value / maxVal) * 100, b.value > 0 ? 12 : 4) : 4;
                        return (
                            <div className="bar-col" key={b.label} title={`${b.label}: ${b.value}`}>
                                <div className="bar-track">
                                    <div
                                        className={`bar-fill ${b.isPeak && b.value > 0 ? "is-peak" : ""}`}
                                        style={{ height: `${pct}%` }}
                                    />
                                </div>
                                <span className="bar-label mono">{b.label}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export function DonutSplitChart({
    title,
    subtitle,
    badge,
    centerLabel,
    centerValue,
    segments,
}) {
    const total = segments.reduce((acc, s) => acc + s.value, 0);
    const radius = 56;
    const circumference = 2 * Math.PI * radius;

    const arcs = segments.reduce((acc, seg) => {
        const prevEnd = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
        const frac = total > 0 ? seg.value / total : 0;
        const dash = Math.max(frac * circumference - 4, 0);
        acc.push({
            ...seg,
            dash,
            offset: prevEnd,
            nextOffset: prevEnd + frac * circumference,
        });
        return acc;
    }, []);

    return (
        <section className="surface-card donut-panel">
            <div className="chart-panel-header">
                <div>
                    <h2 className="section-heading" style={{ marginBottom: 0 }}>
                        {title}
                    </h2>
                    <p className="section-caption">{subtitle}</p>
                </div>
                {badge && (
                    <span className="kpi-pill kpi-pill-positive">{badge}</span>
                )}
            </div>

            <div className="donut-wrap">
                <svg className="donut-svg" viewBox="0 0 144 144" aria-label={title}>
                    <circle
                        cx="72"
                        cy="72"
                        r={radius}
                        fill="none"
                        stroke="var(--bg-raised)"
                        strokeWidth="16"
                    />
                    {total > 0 &&
                        arcs.map((seg) => {
                            if (seg.value <= 0) return null;

                            return (
                                <circle
                                    key={seg.label}
                                    cx="72"
                                    cy="72"
                                    r={radius}
                                    fill="none"
                                    stroke={seg.color}
                                    strokeWidth="16"
                                    strokeDasharray={`${seg.dash} ${circumference}`}
                                    strokeDashoffset={-seg.offset}
                                    strokeLinecap="round"
                                    transform="rotate(-90 72 72)"
                                />
                            );
                        })}
                </svg>

                <div className="donut-center">
                    <span className="donut-center-label">{centerLabel}</span>
                    <span className="donut-center-value">{centerValue}</span>
                </div>
            </div>

            <div className="donut-legend">
                {segments.map((seg) => {
                    const pct = total > 0 ? ((seg.value / total) * 100).toFixed(1) : "0.0";
                    return (
                        <div className="donut-legend-row" key={seg.label}>
                            <div className="donut-legend-left">
                                <span
                                    className="donut-swatch-bar"
                                    style={{ backgroundColor: seg.color }}
                                />
                                <div>
                                    <div className="donut-legend-title">{seg.label}</div>
                                    <div className="donut-legend-pct mono">{pct}% of total</div>
                                </div>
                            </div>
                            <span className="donut-legend-val mono">{seg.value}</span>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export function RankedBooksCard({ title, subtitle, linkTo, linkLabel, items }) {
    const maxVal = Math.max(...items.map((item) => item.metric || 0), 1);

    return (
        <section className="surface-card">
            <div className="section-header-row">
                <div>
                    <h2 className="section-heading" style={{ marginBottom: 0 }}>
                        {title}
                    </h2>
                    <p className="section-caption">{subtitle}</p>
                </div>
                {linkTo && (
                    <Link to={linkTo} className="view-all-link">
                        <span>{linkLabel || "View all"}</span>
                        <ArrowRight size={14} strokeWidth={1.75} />
                    </Link>
                )}
            </div>

            {items.length === 0 ? (
                <div className="table-empty">No titles available</div>
            ) : (
                <div className="ranked-list">
                    {items.map((item, idx) => {
                        const pct = maxVal > 0 ? Math.max((item.metric / maxVal) * 100, 12) : 12;
                        return (
                            <div className="ranked-row" key={item.id ?? idx}>
                                <span className="ranked-index mono">
                                    {String(idx + 1).padStart(2, "0")}
                                </span>

                                <BookCover
                                    src={item.image}
                                    title={item.title}
                                    index={idx}
                                    className="book-cover-swatch"
                                />

                                <div className="ranked-info">
                                    <div className="ranked-title">{item.title}</div>
                                    <div className="ranked-author">{item.subtitle}</div>
                                </div>

                                {item.tag && <span className="ranked-tag">{item.tag}</span>}

                                <div className="ranked-bar-wrap">
                                    <div className="ranked-bar-track">
                                        <div
                                            className="ranked-bar-fill"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </div>

                                <span className="ranked-value mono">{item.displayMetric}</span>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export function ActiveLoansHighlightCard({
    title,
    subtitle,
    activeCount,
    totalCount,
    nextDue,
    linkTo,
    linkLabel,
}) {
    const ratio = totalCount > 0 ? Math.min((activeCount / totalCount) * 100, 100) : 0;

    return (
        <section className="surface-card highlight-panel">
            <div className="chart-panel-header">
                <div>
                    <h2 className="section-heading" style={{ marginBottom: 0 }}>
                        {title}
                    </h2>
                    <p className="section-caption">{subtitle}</p>
                </div>
                <span className="kpi-icon-box" style={{ color: "var(--accent)" }}>
                    <AlertTriangle size={16} strokeWidth={1.75} />
                </span>
            </div>

            <div className="highlight-gradient-box">
                <div className="highlight-box-label">Currently borrowed</div>
                <div className="highlight-box-value mono">{activeCount}</div>
                <div className="highlight-progress-track">
                    <div
                        className="highlight-progress-fill"
                        style={{ width: `${Math.max(ratio, activeCount > 0 ? 18 : 6)}%` }}
                    />
                </div>
                <div className="highlight-box-foot">
                    <span>{nextDue ? `Next due: ${nextDue}` : "No pending due dates"}</span>
                    <span className="mono">{ratio.toFixed(0)}% of records</span>
                </div>
            </div>

            {linkTo && (
                <Link to={linkTo} className="btn btn-secondary" style={{ width: "100%" }}>
                    <span>{linkLabel || "Manage borrowed books"}</span>
                    <ArrowRight size={14} strokeWidth={1.75} />
                </Link>
            )}
        </section>
    );
}
