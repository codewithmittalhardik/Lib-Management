import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Upload, User } from "lucide-react";
import api from "../services/api";
import { formatApiError } from "../utils/format";
import "../styles/Profile.css";

function Profile() {
    const [profile, setProfile] = useState({
        phone: "",
        address: "",
        date_of_birth: "",
        image: null,
    });

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const getProfile = async () => {
        try {
            const res = await api.get("users/profile/");

            setProfile({
                phone: res.data.phone || "",
                address: res.data.address || "",
                date_of_birth: res.data.date_of_birth || "",
                image: res.data.image || null,
            });
        } catch {
            setError("Unable to load profile");
        }
    };

    useEffect(() => {
        getProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile({
            ...profile,
            [name]: value,
        });
    };

    const handleImage = (e) => {
        if (e.target.files && e.target.files[0]) {
            setProfile({
                ...profile,
                image: e.target.files[0],
            });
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
            await api.patch("users/profile/", data);
            setMessage("Profile updated");
            await getProfile();
        } catch (err) {
            setError(formatApiError(err, "Unable to update profile"));
        } finally {
            setLoading(false);
        }
    };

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

            <form className="surface-card account-form" onSubmit={handleSubmit}>
                <div className="profile-avatar-row">
                    {profile.image && typeof profile.image === "string" ? (
                        <img
                            src={profile.image}
                            alt="Profile"
                            className="profile-avatar"
                        />
                    ) : (
                        <div className="profile-avatar-placeholder" aria-hidden="true">
                            <User size={24} strokeWidth={1.5} />
                        </div>
                    )}

                    <div className="profile-upload-meta">
                        <span className="field-label">Profile photo</span>
                        <label className="btn btn-secondary btn-sm profile-upload-btn">
                            <Upload size={14} strokeWidth={1.5} />
                            <span>
                                {profile.image instanceof File
                                    ? profile.image.name
                                    : "Choose image"}
                            </span>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImage}
                                hidden
                            />
                        </label>
                    </div>
                </div>

                <div className="field">
                    <label className="field-label" htmlFor="profile-phone">
                        Phone number
                    </label>
                    <input
                        id="profile-phone"
                        className="input mono"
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
                        className="input mono"
                        type="date"
                        name="date_of_birth"
                        value={profile.date_of_birth}
                        onChange={handleChange}
                    />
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
        </div>
    );
}

export default Profile;
