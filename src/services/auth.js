import api from "./api";

export function saveAuthSession(data) {
    if (data?.access) {
        localStorage.setItem("access", data.access);
    }
    if (data?.refresh) {
        localStorage.setItem("refresh", data.refresh);
    }
    if (data?.is_staff !== undefined && data?.is_staff !== null) {
        localStorage.setItem("is_staff", String(data.is_staff));
    }
}

export const OAUTH_PROVIDERS = {
    google: {
        id: "google",
        label: "Google",
        clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || "",
        envVar: "VITE_GOOGLE_CLIENT_ID",
        authEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
        scope: "openid email profile",
        responseType: "code",
    },
    github: {
        id: "github",
        label: "GitHub",
        clientId: import.meta.env.VITE_GITHUB_CLIENT_ID || "",
        envVar: "VITE_GITHUB_CLIENT_ID",
        authEndpoint: "https://github.com/login/oauth/authorize",
        scope: "user:email",
        responseType: null,
    },
};

export function getOAuthRedirectUri(provider) {
    return `${window.location.origin}/accounts/${provider}/login/callback/`;
}

export function startOAuthLogin(provider) {
    const config = OAUTH_PROVIDERS[provider];
    if (!config) {
        throw new Error("Unsupported sign-in provider.");
    }
    if (!config.clientId) {
        throw new Error(
            `${config.label} login is not configured yet (missing ${config.envVar}).`
        );
    }

    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    const state = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem(`oauth_state_${provider}`, state);

    const params = new URLSearchParams({
        client_id: config.clientId,
        redirect_uri: getOAuthRedirectUri(provider),
        scope: config.scope,
        state,
    });

    if (config.responseType) {
        params.set("response_type", config.responseType);
    }

    window.location.assign(`${config.authEndpoint}?${params.toString()}`);
}

export async function logout() {
    const refresh = localStorage.getItem("refresh");

    try {
        if (refresh) {
            await api.post("users/logout/", {
                refresh: refresh
            });
        }
    } catch (err) {
        console.log("Logout request failed", err);
    } finally {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("is_staff");

        window.location.href = "/login";
    }
}