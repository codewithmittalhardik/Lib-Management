import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertCircle,
    ArrowRight,
    CheckCircle2,
    KeyRound,
    Repeat,
    Trash2,
    Upload,
} from "lucide-react";
import api from "../services/api";
import {
    extractProfileIdentity,
    formatApiError,
    getStudentUniqueId,
    resolveMediaUrl,
} from "../utils/format";
import "../styles/Profile.css";

function Profile() {
    const isStaff = localStorage.getItem("is_staff") === "true";

    const [profile, setProfile] = useState({
        phone: "",
        address: "",
        date_of_birth: "",
        image: null,
    });
    const [accountUser, setAccountUser] = useState({
        displayName: isStaff ? "Staff Account" : "Student",
        username: "",
        email: "",
        studentId: "—",
    });
    const [savedImage, setSavedImage] = useState("");
    const [previewUrl, setPreviewUrl] = useState("");

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [removing, setRemoving] = useState(false);
    const fileInputRef = useRef(null);

    const getProfile = useCallback(async () => {
        try {
            const res = await api.get("users/profile/");
            const resolvedImage = resolveMediaUrl(res.data.image);
            const identity = extractProfileIdentity(res.data);
            const studentId = getStudentUniqueId(res.data);

            setProfile({
                phone: res.data.phone || "",
                address: res.data.address || "",
                date_of_birth: res.data.date_of_birth || "",
                image: res.data.image || null,
            });
            setAccountUser({
                displayName: identity.displayName,
                username: identity.username,
                email: identity.email,
                studentId,
            });
            setSavedImage(res.data.image || "");
            setPreviewUrl(resolvedImage);
            return res.data;
        } catch {
            setError("Unable to load profile");
            return null;
        }
    }, []);

    useEffect(() => {
        getProfile();
    }, [getProfile]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile({
            ...profile,
            [name]: value,
        });
    };

    const handleImage = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setProfile({
                ...profile,
                image: file,
            });
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleRemoveImage = async () => {
        setError("");
        setMessage("");

        if (!savedImage) {
            setProfile((prev) => ({ ...prev, image: null }));
            setPreviewUrl("");
            if (fileInputRef.current) fileInputRef.current.value = "";
            return;
        }

        setRemoving(true);

        try {
            try {
                await api.patch("users/profile/", { image: null });
            } catch (patchErr) {
                if (patchErr?.response?.status === 400) {
                    const emptyForm = new FormData();
                    emptyForm.append("image", "");
                    await api.patch("users/profile/", emptyForm);
                } else {
                    throw patchErr;
                }
            }

            setProfile((prev) => ({ ...prev, image: null }));
            setSavedImage("");
            setPreviewUrl("");
            if (fileInputRef.current) fileInputRef.current.value = "";
            setMessage("Profile photo removed");
            window.dispatchEvent(
                new CustomEvent("profile-updated", {
                    detail: { image: "" },
                })
            );
        } catch (err) {
            setError(formatApiError(err, "Unable to remove profile photo"));
        } finally {
            setRemoving(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");
        setLoading(true);

        const data = new FormData();
        data.append("phone", profile.phone);
        data.append("address", profile.address);
        data.append("date_of_birth", profile.date_of_birth);

        if (profile.image instanceof File) {
            data.append("image", profile.image);
        }

        try {
            const patchRes = await api.patch("users/profile/", data);
            setMessage("Profile updated");
            const latest = (await getProfile()) || patchRes.data;
            const latestIdentity = extractProfileIdentity(latest);
            window.dispatchEvent(
                new CustomEvent("profile-updated", {
                    detail: {
                        username: latestIdentity.displayName,
                        image: latest?.image || "",
                    },
                })
            );
        } catch (err) {
            setError(formatApiError(err, "Unable to update profile"));
        } finally {
            setLoading(false);
        }
    };

    const displayName = accountUser.displayName;
    const firstLetter = displayName.slice(0, 1).toUpperCase();

    return (
        <div className="page-container">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Profile</h1>
                    <p className="page-subtitle">
                        Member contact details and identification
                    </p>
                </div>
            </header>

            <div className="account-grid">
                <form className="surface-card account-form" onSubmit={handleSubmit}>
                    <div className="profile-avatar-row">
                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt="Profile"
                                className="profile-avatar"
                            />
                        ) : (
                            <div className="profile-avatar-placeholder" aria-hidden="true">
                                {firstLetter}
                            </div>
                        )}

                        <div className="profile-upload-meta">
                            <span className="field-label">Profile photo</span>
                            <span className="profile-upload-hint">
                                Shown in the header and sidebar account card
                            </span>
                            <div className="profile-upload-actions">
                                <label className="btn btn-secondary btn-sm profile-upload-btn">
                                    <Upload size={14} strokeWidth={1.5} />
                                    <span>
                                        {profile.image instanceof File
                                            ? profile.image.name
                                            : "Choose image"}
                                    </span>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImage}
                                        hidden
                                    />
                                </label>

                                {previewUrl && (
                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm"
                                        onClick={handleRemoveImage}
                                        disabled={removing}
                                    >
                                        <Trash2 size={14} strokeWidth={1.5} />
                                        <span>{removing ? "Removing..." : "Delete"}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="account-field-row">
                        <div className="field">
                            <label className="field-label" htmlFor="profile-username">
                                Username
                            </label>
                            <input
                                id="profile-username"
                                className="input"
                                type="text"
                                value={accountUser.username || displayName}
                                readOnly
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="profile-email">
                                Email ID
                            </label>
                            <input
                                id="profile-email"
                                className="input"
                                type="email"
                                value={accountUser.email}
                                placeholder="Not available"
                                readOnly
                            />
                        </div>
                    </div>

                    <div className="account-field-row">
                        <div className="field">
                            <label className="field-label" htmlFor="profile-phone">
                                Phone number
                            </label>
                            <input
                                id="profile-phone"
                                className="input tabular"
                                type="text"
                                name="phone"
                                value={profile.phone}
                                onChange={handleChange}
                                placeholder="+91 98765 43210"
                            />
                        </div>

                        <div className="field">
                            <label className="field-label" htmlFor="profile-dob">
                                Date of birth
                            </label>
                            <input
                                id="profile-dob"
                                className="input tabular"
                                type="date"
                                name="date_of_birth"
                                value={profile.date_of_birth}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="field">
                        <label className="field-label" htmlFor="profile-address">
                            Address
                        </label>
                        <textarea
                            id="profile-address"
                            className="textarea"
                            name="address"
                            value={profile.address}
                            onChange={handleChange}
                            placeholder="Street, city, postal code"
                        />
                    </div>

                    {message && (
                        <div className="banner banner-success" style={{ marginBottom: 0 }}>
                            <span className="banner-content">
                                <CheckCircle2 size={16} strokeWidth={1.5} />
                                {message}
                            </span>
                        </div>
                    )}

                    {error && (
                        <div className="banner banner-error" style={{ marginBottom: 0 }}>
                            <span className="banner-content">
                                <AlertCircle size={16} strokeWidth={1.5} />
                                {error}
                            </span>
                        </div>
                    )}

                    <div className="account-actions">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save changes"}
                        </button>
                    </div>
                </form>

                <aside className="account-side-stack">
                    <div className="member-id-card">
                        <div className="member-id-top">
                            <div className="member-id-identity">
                                <span className="member-id-avatar">
                                    {previewUrl ? (
                                        <img src={previewUrl} alt={displayName} />
                                    ) : (
                                        firstLetter
                                    )}
                                </span>
                                <div style={{ minWidth: 0 }}>
                                    <div className="member-id-name">{displayName}</div>
                                    <div className="member-id-email">
                                        {accountUser.email || "Library account"}
                                    </div>
                                </div>
                            </div>

                            <span className="member-id-pill">
                                {isStaff ? "Staff" : "Student"}
                            </span>
                        </div>

                        <div className="member-id-meta">
                            <div>
                                <div className="member-id-meta-label">Role</div>
                                <div className="member-id-meta-val">
                                    {isStaff ? "Head Librarian" : "Student"}
                                </div>
                            </div>
                            <div>
                                <div className="member-id-meta-label">
                                    {isStaff ? "Staff ID" : "Student ID"}
                                </div>
                                <div className="member-id-meta-val mono">
                                    {accountUser.studentId}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="surface-card">
                        <h2 className="section-heading">Account shortcuts</h2>
                        <p className="section-caption">
                            Manage security and active book borrows
                        </p>

                        <div className="side-link-list">
                            <Link to="/change-password" className="side-link-row">
                                <span className="side-link-left">
                                    <KeyRound size={16} strokeWidth={1.75} />
                                    <span>Change password</span>
                                </span>
                                <ArrowRight size={15} className="side-link-arrow" />
                            </Link>

                            <Link to="/borrow" className="side-link-row">
                                <span className="side-link-left">
                                    <Repeat size={16} strokeWidth={1.75} />
                                    <span>Borrowed books</span>
                                </span>
                                <ArrowRight size={15} className="side-link-arrow" />
                            </Link>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export default Profile;
