function formatErrorObject(obj) {
    if (!obj || typeof obj !== "object") return "";
    const parts = Object.entries(obj)
        .map(([key, value]) => {
            const msg = Array.isArray(value) ? value.join(", ") : String(value ?? "");
            if (!msg) return "";
            return key === "non_field_errors" ? msg : `${key}: ${msg}`;
        })
        .filter(Boolean);
    return parts.join(" · ");
}

export function formatApiError(err, fallback = "Request failed") {
    const data = err?.response?.data;

    if (!data) {
        return err?.message || fallback;
    }

    if (typeof data === "string") {
        return data;
    }

    if (data.errors && typeof data.errors === "object") {
        const formattedErrors = formatErrorObject(data.errors);
        if (formattedErrors) {
            return formattedErrors;
        }
    }

    if (data.detail) {
        return String(data.detail);
    }

    if (data.error) {
        return String(data.error);
    }

    if (data.message) {
        return String(data.message);
    }

    if (typeof data === "object") {
        const formatted = formatErrorObject(data);
        if (formatted) {
            return formatted;
        }
    }

    return fallback;
}

export function formatDate(value) {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toISOString().slice(0, 10);
}

export function formatPrice(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return "₹0.00";
    return `₹${num.toFixed(2)}`;
}

function getApiOrigin() {
    const raw = import.meta.env.VITE_API_URL || "";
    if (!raw) return "";
    try {
        return new URL(raw).origin;
    } catch {
        return raw.replace(/\/api\/?$/, "");
    }
}

export function resolveMediaUrl(url) {
    if (!url || typeof url !== "string") return "";
    if (
        url.startsWith("http://") ||
        url.startsWith("https://") ||
        url.startsWith("blob:") ||
        url.startsWith("data:")
    ) {
        return url;
    }
    const clean = url.startsWith("/") ? url : `/${url}`;
    const origin = getApiOrigin();
    return origin ? `${origin}${clean}` : clean;
}

export function extractProfileIdentity(data) {
    const userObj = data?.user && typeof data.user === "object" ? data.user : null;
    const userStr = typeof data?.user === "string" ? data.user : "";

    const first = userObj?.first_name || data?.first_name || "";
    const last = userObj?.last_name || data?.last_name || "";
    const fullName = [first, last].filter(Boolean).join(" ").trim();

    const username = userObj?.username || data?.username || userStr || "";
    const email = userObj?.email || data?.email || "";
    const displayName = username || fullName || "Student";

    return { displayName, username, email };
}

export function getStudentUniqueId(data) {
    if (data?.student_id) return String(data.student_id);

    const numericId =
        (data?.user && typeof data.user === "object" ? data.user.id : null) ??
        (typeof data?.user === "number" ? data.user : null) ??
        data?.id;

    if (numericId != null) {
        return `STU-${String(numericId).padStart(5, "0")}`;
    }

    return "—";
}
