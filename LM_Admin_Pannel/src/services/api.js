import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor — attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("lm_admin_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — unwrap { success, message, data, timestamp }
api.interceptors.response.use(
  (response) => {
    // If response has the standard wrapper, return the data property
    if (response.data && typeof response.data === "object" && "success" in response.data) {
      if (response.data.success === false) {
        const error = new Error(response.data.message || "API Error");
        error.response = response;
        throw error;
      }
      // Return the full response — callers access response.data.data
      return response;
    }
    return response;
  },
  (error) => {
    // Handle 401 — redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem("lm_admin_token");
      localStorage.removeItem("lm_admin_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;