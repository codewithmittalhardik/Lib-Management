import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    ArrowRight,
    BookCheck,
    BookOpen,
    Clock,
    IdCard,
    Layers,
    Library,
    Search,
    ShieldCheck,
    Users,
} from "lucide-react";
import heroImg from "../assets/hero-library.jpg";
import splitImg from "../assets/library-split.jpg";
import "../styles/Landing.css";

const FEATURE_CARDS = [
    {
        title: "Instant Catalog Search",
        desc: "Search titles, authors, and live availability across the entire collection.",
        chip: "Live Stock",
        icon: Search,
    },
    {
        title: "10-Day Borrow Tracking",
        desc: "Automatic 10-day due dates for student borrows with one-click return logging.",
        chip: "10 Days",
        icon: Clock,
    },
    {
        title: "Member & Staff Telemetry",
        desc: "Monitor borrowing activity, inventory ratios, and member history in real time.",
        chip: "CSV Export",
        icon: Activity,
    },
];

const WORKFLOW_STEPS = [
    {
        title: "Browse & Search Catalog",
        body: "Explore every title with cover artwork, author details, pricing, and instant availability filters.",
    },
    {
        title: "Borrow for 10 Days",
        body: "Students select an available book and borrow it under a standard 10-day return window.",
    },
    {
        title: "Manage Student Profiles",
        body: "Each student receives a personal profile card displaying username, email ID, photo, and Student ID.",
    },
    {
        title: "Track Staff Reports",
        body: "Librarians manage books, review user borrowing history, and export ledger records cleanly.",
    },
];

const GLASS_TILES = [
    {
        num: "[ 01 ]",
        icon: BookOpen,
        title: "Cover-First Catalog",
        body: "Upload custom cover imagery when creating or editing books.",
    },
    {
        num: "[ 02 ]",
        icon: Clock,
        title: "10-Day Due Dates",
        body: "Predictable borrowing schedules tracked per record.",
    },
    {
        num: "[ 03 ]",
        icon: IdCard,
        title: "Unique Student IDs",
        body: "Dedicated student identification cards linked to each profile.",
    },
    {
        num: "[ 04 ]",
        icon: ShieldCheck,
        title: "Role Permissions",
        body: "Separate student borrowing access and librarian inventory controls.",
    },
];

function Landing() {
    const [activeCard, setActiveCard] = useState(1);
    const [openStep, setOpenStep] = useState(1);
    const isAuthenticated = Boolean(localStorage.getItem("access"));

    const primaryHref = isAuthenticated ? "/dashboard" : "/register";
    const primaryLabel = isAuthenticated ? "Open Console" : "Explore Platform";

    return (
        <div className="landing-root">
            <div className="landing-nav-wrap">
                <header className="landing-nav">
                    <nav className="landing-nav-links" aria-label="Landing navigation">
                        <a href="#features">Platform</a>
                        <a href="#workflow">Workflow</a>
                        <a href="#metrics">Metrics</a>
                        <a href="#contact">Contact</a>
                    </nav>

                    <Link to="/" className="landing-brand">
                        <span className="landing-brand-dot" aria-hidden="true">
                            <Library size={14} strokeWidth={1.75} />
                        </span>
                        <span>Library Management</span>
                    </Link>

                    <div className="landing-nav-actions">
                        <Link
                            to={isAuthenticated ? "/dashboard" : "/login"}
                            className="landing-login-link"
                        >
                            {isAuthenticated ? "Dashboard" : "Log in"}
                        </Link>
                        <Link to={primaryHref} className="landing-cta-pill">
                            <span>{primaryLabel}</span>
                            <span className="landing-cta-circle" aria-hidden="true">
                                <ArrowRight size={13} strokeWidth={2} />
                            </span>
                        </Link>
                    </div>
                </header>
            </div>

            <section className="landing-hero">
                <img
                    src={heroImg}
                    alt="Sunlit modern library reading room"
                    className="landing-hero-img"
                />
                <div className="landing-hero-scrim" aria-hidden="true" />

                <div className="landing-hero-inner">
                    <span className="landing-hero-pill">
                        PERSONAL LIBRARY INTELLIGENCE
                    </span>

                    <h1 className="landing-hero-title">
                        Turn Your Library Into Intelligence
                    </h1>

                    <p className="landing-hero-sub">
                        Search the catalog, issue 10-day borrows, and track book
                        availability in one calm workspace for students and librarians.
                    </p>

                    <div className="landing-hero-actions">
                        <Link
                            to={primaryHref}
                            className="landing-cta-pill landing-cta-light"
                        >
                            <span>{primaryLabel}</span>
                            <span className="landing-cta-circle" aria-hidden="true">
                                <ArrowRight size={14} strokeWidth={2} />
                            </span>
                        </Link>
                    </div>

                    <div className="landing-hero-meta">
                        <span>[ LIVE CATALOG ]</span>
                        <span>[ 10-DAY BORROWING ]</span>
                    </div>
                </div>
            </section>

            <div className="landing-capability-strip">
                <div className="landing-capability-inner">
                    <div className="capability-item">
                        <BookOpen size={16} strokeWidth={1.75} />
                        <span>Catalog Indexing</span>
                    </div>
                    <div className="capability-item">
                        <Clock size={16} strokeWidth={1.75} />
                        <span>10-Day Circulation</span>
                    </div>
                    <div className="capability-item">
                        <IdCard size={16} strokeWidth={1.75} />
                        <span>Student ID Cards</span>
                    </div>
                    <div className="capability-item">
                        <Layers size={16} strokeWidth={1.75} />
                        <span>Staff Telemetry</span>
                    </div>
                </div>
            </div>

            <section className="landing-section">
                <div className="statement-top">
                    <span>— UNIFIED LIBRARY SYSTEM</span>
                    <span>© 2026</span>
                </div>

                <div className="statement-grid">
                    <div>
                        <h2 className="statement-headline">
                            Library Management brings together catalog search, student
                            borrowing, and staff telemetry into one unified platform
                            designed{" "}
                            <span className="statement-muted">
                                to keep every book accounted for in real time
                            </span>
                        </h2>

                        <div style={{ marginTop: "28px" }}>
                            <Link to={primaryHref} className="landing-cta-pill">
                                <span>See How It Works</span>
                                <span className="landing-cta-circle" aria-hidden="true">
                                    <ArrowRight size={13} strokeWidth={2} />
                                </span>
                            </Link>
                        </div>
                    </div>

                    <div className="statement-preview-card">
                        <span className="statement-preview-badge">
                            Real-Time Circulation
                        </span>
                        <div>
                            <div style={{ fontSize: "24px", fontWeight: 500 }}>
                                10-Day Borrows
                            </div>
                            <div
                                style={{
                                    fontSize: "12px",
                                    color: "rgba(255,255,255,0.78)",
                                    marginTop: "4px",
                                }}
                            >
                                Automated due dates, instant status badges, and clean
                                member audit history.
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section id="features" className="landing-section" style={{ paddingTop: 0 }}>
                <div className="features-header">
                    <h2 className="features-title">
                        The Power of Smart Library Operations
                    </h2>
                    <p className="features-caption">
                        Built for students borrowing course titles and librarians
                        managing daily inventory turnover.
                    </p>
                </div>

                <div className="feature-cards-grid">
                    {FEATURE_CARDS.map((card, idx) => {
                        const Icon = card.icon;
                        const isHighlighted = activeCard === idx;

                        return (
                            <article
                                key={card.title}
                                className={`feature-glass-card ${
                                    isHighlighted ? "is-highlighted" : ""
                                }`}
                                onMouseEnter={() => setActiveCard(idx)}
                                onClick={() => setActiveCard(idx)}
                            >
                                <div>
                                    <h3>{card.title}</h3>
                                    <p>{card.desc}</p>
                                </div>

                                <div className="feature-visual-well">
                                    <span className="feature-chip">{card.chip}</span>
                                    <span
                                        className="feature-visual-icon"
                                        aria-hidden="true"
                                    >
                                        <Icon size={18} strokeWidth={1.75} />
                                    </span>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            <section id="workflow" className="workflow-band">
                <img
                    src={splitImg}
                    alt="Student holding a hardcover book in library light"
                    className="workflow-bg-img"
                />
                <div className="workflow-scrim" aria-hidden="true" />

                <div className="workflow-inner">
                    <div className="workflow-quote">
                        “Having instant visibility into available titles, student
                        profiles, and 10-day due dates made library circulation
                        effortless.”
                        <div className="workflow-quote-meta">
                            Academic Library Workflow
                        </div>
                    </div>

                    <div className="workflow-glass-panel">
                        <h2 className="workflow-panel-title">
                            How Library Management Transforms Operations
                        </h2>

                        <div className="workflow-accordion">
                            {WORKFLOW_STEPS.map((step, idx) => {
                                const isOpen = openStep === idx;

                                return (
                                    <button
                                        key={step.title}
                                        type="button"
                                        className={`workflow-step ${
                                            isOpen ? "is-open" : ""
                                        }`}
                                        onClick={() => setOpenStep(idx)}
                                    >
                                        <div className="workflow-step-head">
                                            <span>{step.title}</span>
                                            {isOpen && (
                                                <span
                                                    className="workflow-step-arrow"
                                                    aria-hidden="true"
                                                >
                                                    <ArrowRight
                                                        size={14}
                                                        strokeWidth={1.75}
                                                    />
                                                </span>
                                            )}
                                        </div>

                                        {isOpen && (
                                            <p className="workflow-step-body">
                                                {step.body}
                                            </p>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{ marginTop: "24px" }}>
                            <Link
                                to={primaryHref}
                                className="landing-cta-pill landing-cta-light"
                            >
                                <span>Get Started</span>
                                <span className="landing-cta-circle" aria-hidden="true">
                                    <ArrowRight size={13} strokeWidth={2} />
                                </span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section id="metrics" className="landing-section">
                <h2 className="metrics-headline">
                    Built for Modern Academic Libraries
                </h2>

                <div className="metrics-grid">
                    <div>
                        <div className="metric-fig">10 Days</div>
                        <div className="metric-caption">Standard Student Borrow</div>
                    </div>
                    <div>
                        <div className="metric-fig">100%</div>
                        <div className="metric-caption">Real-Time Stock Sync</div>
                    </div>
                    <div>
                        <div className="metric-fig">24/7</div>
                        <div className="metric-caption">Online Catalog Access</div>
                    </div>
                    <div>
                        <div className="metric-fig">CSV</div>
                        <div className="metric-caption">Instant Staff Exports</div>
                    </div>
                </div>
            </section>

            <section className="glass-band">
                <div className="landing-section">
                    <div className="glass-band-head">
                        <h2 className="glass-band-title">
                            Designed Around
                            <br />
                            Your Library
                        </h2>

                        <div className="glass-band-right">
                            <span>
                                Clean member self-service paired with structured
                                librarian controls and visual reporting.
                            </span>
                            <Link
                                to={primaryHref}
                                className="landing-cta-pill landing-cta-light"
                            >
                                <span>Start Your Journey</span>
                                <span className="landing-cta-circle" aria-hidden="true">
                                    <ArrowRight size={13} strokeWidth={2} />
                                </span>
                            </Link>
                        </div>
                    </div>

                    <div className="glass-four-grid">
                        {GLASS_TILES.map((tile) => {
                            const Icon = tile.icon;
                            return (
                                <article className="glass-tile" key={tile.num}>
                                    <span className="glass-tile-num">{tile.num}</span>

                                    <div
                                        className="glass-tile-icon-ring"
                                        aria-hidden="true"
                                    >
                                        <Icon size={24} strokeWidth={1.5} />
                                    </div>

                                    <div>
                                        <h3>{tile.title}</h3>
                                        <p>{tile.body}</p>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            <footer id="contact" className="landing-footer">
                <div className="landing-footer-inner">
                    <div>
                        <Link to="/" className="landing-brand">
                            <span className="landing-brand-dot" aria-hidden="true">
                                <Library size={14} strokeWidth={1.75} />
                            </span>
                            <span>Library Management</span>
                        </Link>

                        <h2 className="footer-cta-title">
                            Ready to Manage Your Library?
                        </h2>

                        <div style={{ marginTop: "20px" }}>
                            <Link
                                to={isAuthenticated ? "/dashboard" : "/login"}
                                className="landing-cta-pill"
                            >
                                <span>
                                    {isAuthenticated ? "Open Dashboard" : "Sign in"}
                                </span>
                                <span className="landing-cta-circle" aria-hidden="true">
                                    <ArrowRight size={13} strokeWidth={2} />
                                </span>
                            </Link>
                        </div>
                    </div>

                    <div>
                        <div className="footer-col-title">Platform</div>
                        <div className="footer-col-links">
                            <a href="#features">Features</a>
                            <a href="#workflow">Workflow</a>
                            <a href="#metrics">Metrics</a>
                        </div>
                    </div>

                    <div>
                        <div className="footer-col-title">Workspace</div>
                        <div className="footer-col-links">
                            <Link to="/dashboard">Dashboard</Link>
                            <Link to="/books">Catalog</Link>
                            <Link to="/borrow">Borrow</Link>
                        </div>
                    </div>

                    <div>
                        <div className="footer-col-title">Account</div>
                        <div className="footer-col-links">
                            <Link to="/login">Log in</Link>
                            <Link to="/register">Create account</Link>
                            <Link to="/profile">Profile</Link>
                        </div>
                    </div>
                </div>

                <div className="landing-footer-bottom">
                    <span>© 2026 Library Management</span>
                    <span className="mono">
                        <BookCheck
                            size={12}
                            strokeWidth={1.75}
                            style={{ verticalAlign: "-2px", marginRight: "6px" }}
                        />
                        <Users
                            size={12}
                            strokeWidth={1.75}
                            style={{ verticalAlign: "-2px", marginRight: "6px" }}
                        />
                        Student & Librarian Console
                    </span>
                </div>
            </footer>
        </div>
    );
}

export default Landing;
