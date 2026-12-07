import axios from "axios";
import { encerrarSessao } from "../services/sessaoService";

const api = axios.create({
    baseURL: "https://localhost:7041/api"
});

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && window.location.pathname !== "/") {
            encerrarSessao();
            window.location.href = "/";
        }
        return Promise.reject(error);
    }
);

export default api;