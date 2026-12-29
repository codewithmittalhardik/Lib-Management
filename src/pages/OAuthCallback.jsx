import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AlertCircle, ArrowRight, Library, Loader2, User } from "lucide-react";
import api from "../services/api";
import {
    OAUTH_PROVIDERS,
    getOAuthRedirectUri,
    saveAuthSession,
} from "../services/auth";
import { formatApiError } from "../utils/format";
import { GitHubIcon, GoogleIcon } from "../components/SocialAuthButtons";
import "../styles/AuthPages.css";

const pendingOAuthExchanges = new Map();

function extractErrorMessages(value) {
    if (!value) return "";
    if (Array.isArray(value)) {
        return value.map((item) => String(item)).filter(Boolean).join(" ");
    }
    return String(value);
}

function OAuthCallback({ provider: propProvider }) {
    const paramsObj = useParams();
    const provider = propProvider || paramsObj.provider;
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const providerConfig = OAUTH_PROVIDERS[provider];
    const providerLabel = providerConfig?.label || "Social";

    const code = params.get("code") || "";
    const state = params.get("state") || "";
    const oauthError = params.get("error_description") || params.get("error") || "";

    const preflightError = useMemo(() => {
        if (!providerConfig) {
            return "Unsupported sign-in provider.";
        }
        if (oauthError) {
            return `${providerLabel} sign in was cancelled or failed (${oauthError}).`;
        }
        if (!code) {
            return `Missing authorization code from ${providerLabel}.`;
        }
        return "";
    }, [providerConfig, providerLabel, oauthError, code]);

    const [stage, setStage] = useState(() => (preflightError ? "error" : "exchanging"));
    const [error, setError] = useState(() => preflightError);
    const [onboarding, setOnboarding] = useState(null);
    const [username, setUsername] = useState("");
    const [usernameError, setUsernameError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (preflightError || !providerConfig || !code) return;

        let cancelled = false;
        const cacheKey = `${provider}:${code}`;

        if (!pendingOAuthExchanges.has(cacheKey)) {
            const stateKey = `oauth_state_${provider}`;
            const expectedState = sessionStorage.getItem(stateKey);
            sessionStorage.removeItem(stateKey);

            if (expectedState && state && state !== expectedState) {
                pendingOAuthExchanges.set(
                    cacheKey,
                    Promise.reject(new Error("Invalid security state. Please try signing in again."))
                );
            } else {
                const request = api
                    .post(`users/oauth/${provider}/`, {
                        code,
                        redirect_uri: getOAuthRedirectUri(provider),
                    })
                    .then((res) => res.data);
                pendingOAuthExchanges.set(cacheKey, request);
            }
        }

        pendingOAuthExchanges
            .get(cacheKey)
            .then((data) => {
                if (cancelled) return;

                if (data?.needs_username) {
                    setOnboarding({
                        token: data.onboarding_token,
                        email: data.email || "",
                        provider: data.provider || provider,
                    });
                    setUsername(data.suggested_username || "");
                    setStage("username");
                    return;
                }

                if (data?.access) {
                    saveAuthSession(data);
                    navigate("/dashboard", { replace: true });
                    return;
                }

                setError("Unexpected response from server.");
                setStage("error");
            })
            .catch((err) => {
                if (cancelled) return;
                setError(
                    err?.response
                        ? formatApiError(err, `Unable to complete ${providerLabel} sign in`)
                        : err?.message || `Unable to complete ${providerLabel} sign in`
                );
                setStage("error");
            });

        return () => {
            cancelled = true;
        };
    }, [preflightError, providerConfig, provider, providerLabel, code, state, navigate]);

    const handleCompleteSignup = async (e) => {
        e.preventDefault();
        setError("");
        setUsernameError("");

        const trimmed = username.trim();
        if (!trimmed) {
            setUsernameError("Please enter a username.");
            return;
        }
        if (/\s/.test(trimmed)) {
            setUsernameError("Username cannot contain spaces.");
            return;
        }
        if (trimmed.length < 3) {
            setUsernameError("Username must be at least 3 characters.");
            return;
        }

        setSubmitting(true);

        try {
            const res = await api.post("users/oauth/complete/", {
                onboarding_token: onboarding.token,
                username: trimmed,
            });

            if (res.data?.access) {
                saveAuthSession(res.data);
                navigate("/dashboard", { replace: true });
                return;
            }

            setError("Account created, but no session token was returned.");
        } catch (err) {
            const data = err?.response?.data;
            const apiErrors = data?.errors && typeof data.errors === "object" ? data.errors : {};

            const userErr =
                extractErrorMessages(apiErrors.username) ||
                extractErrorMessages(data?.username);

            const bannerErrParts = [
                extractErrorMessages(apiErrors.onboarding_token),
                extractErrorMessages(apiErrors.email),
                extractErrorMessages(apiErrors.detail),
            ].filter(Boolean);

            if (userErr) {
                setUsernameError(userErr);
            }

            if (bannerErrParts.length > 0) {
                setError(bannerErrParts.join(" · "));
            } else if (!userErr) {
                setError(formatApiError(err, "Unable to complete account setup"));
            }
        } finally {
            setSubmitting(false);
        }
    };

    const resolvedProvider = onboarding?.provider || provider;
    const resolvedProviderLabel = OAUTH_PROVIDERS[resolvedProvider]?.label || providerLabel;
    const ProviderBadgeIcon = resolvedProvider === "github" ? GitHubIcon : GoogleIcon;

    return (
        <div className="auth-shell">
            <header className="auth-topbar">
                <Link to="/" className="brand-lockup">
                    <span className="brand-mark" aria-hidden="true">
                        <Library size={16} strokeWidth={1.75} />
                    </span>
                    <span className="brand-name">Library Management</span>
                </Link>

                <Link
                    to="/login"
                    style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "var(--text-secondary)",
                        textDecoration: "none",
                    }}
                >
                    Back to sign in
                </Link>
            </header>

            <main className="auth-center">
                <section className="auth-card">
                    {stage === "exchanging" && (
                        <div className="oauth-status-box">
                            <span className="oauth-status-icon" aria-hidden="true">
                                <Loader2 size={20} strokeWidth={1.75} className="spin" />
                            </span>
                            <div>
                                <h1 className="auth-title" style={{ fontSize: "19px" }}>
                                    Connecting {providerLabel}...
                                </h1>
                                <p className="auth-subtitle" style={{ marginTop: "6px" }}>
                                    Verifying your account with the library server
                                </p>
                            </div>
                        </div>
                    )}

                    {stage === "error" && (
                        <>
                            <div className="auth-header">
                                <h1 className="auth-title">{providerLabel} sign in failed</h1>
                                <p className="auth-subtitle">
                                    We couldn&apos;t finish signing you in
                                </p>
                            </div>

                            <div className="banner banner-error" style={{ marginBottom: "18px" }}>
                                <span className="banner-content">
                                    <AlertCircle size={16} strokeWidth={1.75} />
                                    {error}
                                </span>
                            </div>

                            <Link to="/login" className="btn btn-primary auth-submit">
                                <span>Return to sign in</span>
                                <ArrowRight size={15} strokeWidth={2} />
                            </Link>
                        </>
                    )}

                    {stage === "username" && onboarding && (
                        <>
                            <div className="auth-header">
                                <div className="oauth-identity-pill">
                                    <ProviderBadgeIcon />
                                    <span>{resolvedProviderLabel} account verified</span>
                                </div>
                                <h1 className="auth-title">Choose your username</h1>
                                <p className="auth-subtitle">
                                    Pick a unique student username to finish creating your account
                                </p>
                            </div>

                            <form className="auth-form" onSubmit={handleCompleteSignup} noValidate>
                                <div className="oauth-readonly-row">
                                    <div className="field">
                                        <label className="field-label" htmlFor="oauth-provider">
                                            Provider
                                        </label>
                                        <input
                                            id="oauth-provider"
                                            className="input"
                                            type="text"
                                            value={resolvedProviderLabel}
                                            readOnly
                                        />
                                    </div>

                                    <div className="field">
                                        <label className="field-label" htmlFor="oauth-email">
                                            Email
                                        </label>
                                        <input
                                            id="oauth-email"
                                            className="input"
                                            type="email"
                                            value={onboarding.email || "—"}
                                            readOnly
                                        />
                                    </div>
                                </div>

                                <div className="field">
                                    <label className="field-label" htmlFor="oauth-username">
                                        Username
                                    </label>
                                    <div className="auth-input-wrap">
                                        <User
                                            size={15}
                                            strokeWidth={1.75}
                                            className="auth-input-icon"
                                        />
                                        <input
                                            id="oauth-username"
                                            className={`input ${usernameError ? "input-error" : ""}`}
                                            type="text"
                                            value={username}
                                            onChange={(e) => {
                                                setUsername(e.target.value);
                                                if (usernameError) setUsernameError("");
                                                if (error) setError("");
                                            }}
                                            placeholder="e.g. hardik_mittal"
                                            autoComplete="username"
                                            autoFocus
                                            disabled={submitting}
                                        />
                                    </div>
                                    {usernameError ? (
                                        <span className="field-error-text" role="alert">
                                            {usernameError}
                                        </span>
                                    ) : (
                                        <span className="field-hint">
                                            This name appears on your Student Card and borrow history.
                                        </span>
                                    )}
                                </div>

                                {error && (
                                    <div className="banner banner-error" style={{ marginBottom: 0 }}>
                                        <span className="banner-content">
                                            <AlertCircle size={16} strokeWidth={1.75} />
                                            {error}
                                        </span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="btn btn-primary auth-submit"
                                    disabled={submitting}
                                >
                                    <span>
                                        {submitting ? "Finishing setup..." : "Continue to dashboard"}
                                    </span>
                                    {!submitting && <ArrowRight size={15} strokeWidth={2} />}
                                </button>
                            </form>

                            <div className="auth-links">
                                <span>
                                    Use a different method? <Link to="/login">Back to sign in</Link>
                                </span>
                            </div>
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}

export default OAuthCallback;
