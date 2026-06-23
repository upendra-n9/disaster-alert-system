import axios from "axios";

export const API_BASE_URL = "/api";

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const fetcher = (url: string) => api.get(url).then((res) => res.data);

export const checkLocationRisk = async (lat: number, lon: number) => {
    const response = await api.get(`/alerts/active?lat=${lat}&lon=${lon}`);
    return response.data;
};

export const triggerLoginCheck = async (email: string) => {
    return api.post("/auth/login-check", { email });
};
