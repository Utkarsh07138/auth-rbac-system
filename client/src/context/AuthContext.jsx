import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { jwtDecode } from "jwt-decode";
import { authApi, tokenStore } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);   // { id, role }
  const [loading, setLoading] = useState(true);   // resolves on mount

  // ── helpers ──────────────────────────────────────────────────────────────
  const hydrateUser = (accessToken) => {
    try {
      const decoded = jwtDecode(accessToken);
      setUser({ id: decoded.id, role: decoded.role });
    } catch {
      setUser(null);
    }
  };

  // ── login ─────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    // Keep access token in memory only
    tokenStore.set(data.accessToken);
    // Persist refresh token + slim user info for silent restore on reload
    localStorage.setItem("refreshToken", data.refreshToken);
    hydrateUser(data.accessToken);
    return data;
  };

  // ── logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // Always clear local state even if the server call fails
    } finally {
      tokenStore.clear();
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("authUser");
      setUser(null);
    }
  }, []);

  // ── register (returns to login page, no auto-login) ──────────────────────
  const register = async (name, email, password) => {
    const { data } = await authApi.register({ name, email, password });
    return data;
  };

  // ── silent restore on page reload ────────────────────────────────────────
  useEffect(() => {
    const restoreSession = async () => {
      const storedRefresh = localStorage.getItem("refreshToken");
      if (!storedRefresh) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authApi.refresh(storedRefresh);
        tokenStore.set(data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        hydrateUser(data.accessToken);
      } catch {
        // Refresh token invalid or expired — clean slate
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("authUser");
        tokenStore.clear();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // ── listen for forced logouts triggered by the axios interceptor ──────────
  useEffect(() => {
    const handle = () => {
      setUser(null);
    };
    window.addEventListener("auth:logout", handle);
    return () => window.removeEventListener("auth:logout", handle);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
