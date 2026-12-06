// Axios setup: har request ke saath login token jaata hai
import axios from "axios";

// Laptop par (npm run dev) backend :5000 par hota hai, online deploy mein same link par /api
const baseURL = import.meta.env.DEV ? "http://" + window.location.hostname + ":5000/api" : "/api";
const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes("/auth/")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
