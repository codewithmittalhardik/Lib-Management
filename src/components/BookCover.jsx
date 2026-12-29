import { useState } from "react";
import { resolveMediaUrl } from "../utils/format";

const COVER_GRADIENTS = [
    "linear-gradient(135deg, #149187, #0d635c)",
    "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    "linear-gradient(135deg, #0ea5e9, #0284c7)",
    "linear-gradient(135deg, #111922, #334155)",
    "linear-gradient(135deg, #0f766e, #155e75)",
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
