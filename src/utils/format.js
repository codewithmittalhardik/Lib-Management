export function formatApiError(err, fallback = "Request failed") {
    const data = err?.response?.data;

    if (!data) {
        return err?.message || fallback;
    }

    if (typeof data === "string") {
        return data;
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
        const parts = Object.entries(data).map(([key, value]) => {
            const msg = Array.isArray(value) ? value.join(", ") : String(value);
            return key === "non_field_errors" ? msg : `${key}: ${msg}`;
        });
        if (parts.length > 0) {
            return parts.join(" · ");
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
