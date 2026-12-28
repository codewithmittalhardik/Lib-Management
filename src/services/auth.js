import api from "./api";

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