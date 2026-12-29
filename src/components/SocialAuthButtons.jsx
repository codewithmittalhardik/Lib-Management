import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { startOAuthLogin } from "../services/auth";

export function GoogleIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.11A12 12 0 0 0 12 24z"
            />
            <path
                fill="#FBBC05"
                d="M5.28 14.26A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.26V6.63H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.37l4-3.11z"
            />
            <path
                fill="#EA4335"
                d="M12 4.78c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l4 3.11c.95-2.85 3.6-4.96 6.72-4.96z"
            />
        </svg>
    );
}

export function GitHubIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .5A11.5 11.5 0 0 0 .5 12.26c0 5.18 3.36 9.57 8.01 11.12.59.11.8-.26.8-.57v-2.01c-3.26.72-3.95-1.61-3.95-1.61-.53-1.39-1.3-1.76-1.3-1.76-1.06-.75.08-.73.08-.73 1.18.08 1.8 1.24 1.8 1.24 1.04 1.83 2.74 1.3 3.41.99.11-.78.41-1.3.75-1.6-2.6-.3-5.34-1.33-5.34-5.93 0-1.31.46-2.38 1.21-3.22-.12-.3-.53-1.52.12-3.17 0 0 .99-.32 3.25 1.23a11.06 11.06 0 0 1 5.92 0c2.26-1.55 3.25-1.23 3.25-1.23.65 1.65.24 2.87.12 3.17.75.84 1.21 1.91 1.21 3.22 0 4.61-2.74 5.62-5.35 5.92.42.37.8 1.1.8 2.22v3.29c0 .31.21.68.81.57A11.77 11.77 0 0 0 23.5 12.26 11.5 11.5 0 0 0 12 .5z" />
        </svg>
    );
}

function SocialAuthButtons({ disabled = false, onError }) {
    const [localError, setLocalError] = useState("");
    const [activeProvider, setActiveProvider] = useState("");

    const handleProviderClick = (provider) => {
        setLocalError("");
        if (onError) onError("");
        setActiveProvider(provider);

        try {
            startOAuthLogin(provider);
        } catch (err) {
            setActiveProvider("");
            const msg = err?.message || "Unable to start social sign in";
            if (onError) {
                onError(msg);
            } else {
                setLocalError(msg);
            }
        }
    };

    return (
        <div>
            <div className="social-divider">
                <span>or continue with</span>
            </div>

            <div className="social-auth-grid">
                <button
                    type="button"
                    className="btn-social"
                    disabled={disabled || Boolean(activeProvider)}
                    onClick={() => handleProviderClick("google")}
                >
                    <GoogleIcon />
                    <span>
                        {activeProvider === "google"
                            ? "Redirecting to Google..."
                            : "Continue with Google"}
                    </span>
                </button>

                <button
                    type="button"
                    className="btn-social"
                    disabled={disabled || Boolean(activeProvider)}
                    onClick={() => handleProviderClick("github")}
                >
                    <GitHubIcon />
                    <span>
                        {activeProvider === "github"
                            ? "Redirecting to GitHub..."
                            : "Continue with GitHub"}
                    </span>
                </button>
            </div>

            {!onError && localError && (
                <div className="banner banner-error" style={{ marginTop: "12px", marginBottom: 0 }}>
                    <span className="banner-content">
                        <AlertCircle size={16} strokeWidth={1.75} />
                        {localError}
                    </span>
                </div>
            )}
        </div>
    );
}

export default SocialAuthButtons;
