import { useState } from "react";
import { resolveMediaUrl } from "../utils/format";

const COVER_GRADIENTS = [
    "linear-gradient(135deg, #6e8ca8, #486784)",
    "linear-gradient(135deg, #0ea5e9, #0284c7)",
    "linear-gradient(135deg, #6366f1, #4f46e5)",
    "linear-gradient(135deg, #10b981, #059669)",
    "linear-gradient(135deg, #64748b, #475569)",
];

function BookCover({
    src,
    title = "",
    index = 0,
    className = "book-card-spine",
}) {
    const [failed, setFailed] = useState(false);
    const resolved = !failed ? resolveMediaUrl(src) : "";
    const initial = (title || "B").slice(0, 1).toUpperCase();
    const fallbackBg = COVER_GRADIENTS[index % COVER_GRADIENTS.length];

    if (resolved) {
        return (
            <span className={className} style={{ overflow: "hidden", padding: 0 }}>
                <img
                    src={resolved}
                    alt={title || "Book cover"}
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                    }}
                    onError={() => setFailed(true)}
                />
            </span>
        );
    }

    return (
        <span
            className={className}
            style={{ background: fallbackBg }}
            aria-hidden="true"
        >
            {initial}
        </span>
    );
}

export default BookCover;
