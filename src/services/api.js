import axios from "axios";

const rawApiUrl = import.meta.env.VITE_API_URL || "";
const API_BASE_URL = rawApiUrl
    ? rawApiUrl.endsWith("/")
        ? rawApiUrl
        : `${rawApiUrl}/`
    : "";

const api = axios.create({
    baseURL: API_BASE_URL,
});

const refreshApi = axios.create({
    baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access");

    if (token && !config.url?.includes("users/oauth/")) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (res) => res,

    async (err) => {
        const req = err.config;

        if (
            err.response?.status === 401 &&
            !req._retry &&
            !req.url.includes("users/login/") &&
            !req.url.includes("users/oauth/") &&
            !req.url.includes("users/token/refresh/")
        ) {
            req._retry = true;

            const refresh = localStorage.getItem("refresh");

            if (!refresh) {
                localStorage.clear();
                window.location.href = "/login";
                return Promise.reject(err);
            }

            try {
                const res = await refreshApi.post(
                    "users/token/refresh/",
                    { refresh: refresh }
                );

                localStorage.setItem("access", res.data.access);

                if (res.data.refresh) {
                    localStorage.setItem("refresh", res.data.refresh);
                }

                req.headers.Authorization =
                    `Bearer ${res.data.access}`;

                return api(req);

            } catch (error) {
                localStorage.clear();
                window.location.href = "/login";

                return Promise.reject(error);
            }
        }

        return Promise.reject(err);
    }
);

export default api;