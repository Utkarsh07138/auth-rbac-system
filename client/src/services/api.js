import axios from "axios";

const rawBase = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const cleanBase = rawBase.replace(/\/+$/, "");
const BASE_URL = cleanBase.endsWith("/api") ? cleanBase : `${cleanBase}/api`;



// ─── In-memory access token store ────────────────────────────────────────────
// Keep the access token in memory (not localStorage) for XSS protection.
// The refresh token is persisted in localStorage for SPA reload continuity, protected by single-use rotation.
let _accessToken = null;

export const tokenStore = {
  get: () => _accessToken,
  set: (t) => { _accessToken = t; },
  clear: () => { _accessToken = null; },
};

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ─── Request interceptor — attach access token ────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = tokenStore.get();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor — auto-refresh on 401 ──────────────────────────────
let _refreshing = false;
let _pendingQueue = [];

function processQueue(error, token = null) {
  _pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  _pendingQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Only attempt refresh on 401, and not for the refresh endpoint itself.
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/refresh") &&
      !original.url?.includes("/login")
    ) {
      original._retry = true;

      if (_refreshing) {
        // Queue concurrent requests until the refresh completes
        return new Promise((resolve, reject) => {
          _pendingQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      _refreshing = true;

      const storedRefresh = localStorage.getItem("refreshToken");
      if (!storedRefresh) {
        _refreshing = false;
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken: storedRefresh,
        });

        tokenStore.set(data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);

        processQueue(null, data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (refreshError) {
        processQueue(refreshError, null);
        // Refresh failed → force logout
        tokenStore.clear();
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("authUser");
        window.dispatchEvent(new Event("auth:logout"));
        return Promise.reject(refreshError);
      } finally {
        _refreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ─── Auth API helpers ─────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  refresh: (refreshToken) => api.post("/auth/refresh", { refreshToken }),
  logout: (refreshToken) => api.post("/auth/logout", { refreshToken }),
};

// ─── Users API (Admin only) ───────────────────────────────────────────────────
export const usersApi = {
  getAll: () => api.get("/users"),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
};

// ─── Test Endpoints API (Live RBAC Inspector) ─────────────────────────────────
export const testEndpointsApi = {
  getAdmin: () => api.get("/admin"),
  getManager: () => api.get("/manager-dashboard"),
  getUser: () => api.get("/user-dashboard"),
  getUsers: () => api.get("/users"),
  getHealth: () => api.get("/health"),
};

export default api;

