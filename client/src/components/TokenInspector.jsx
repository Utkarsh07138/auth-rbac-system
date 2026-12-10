import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { tokenStore, authApi } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function TokenInspector() {
  const { user } = useAuth();
  const [tokenDetails, setTokenDetails] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState("");

  const updateDetails = () => {
    const rawToken = tokenStore.get();
    if (rawToken) {
      try {
        const decoded = jwtDecode(rawToken);
        setTokenDetails({
          raw: rawToken,
          header: { alg: "HS256", typ: "JWT" },
          payload: decoded,
        });

        if (decoded.exp) {
          const remaining = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
          setTimeLeft(remaining);
        }
      } catch {
        setTokenDetails(null);
      }
    } else {
      setTokenDetails(null);
    }
  };

  useEffect(() => {
    updateDetails();
    const interval = setInterval(() => {
      const rawToken = tokenStore.get();
      if (rawToken) {
        try {
          const decoded = jwtDecode(rawToken);
          if (decoded.exp) {
            const remaining = Math.max(0, decoded.exp - Math.floor(Date.now() / 1000));
            setTimeLeft(remaining);
          }
        } catch {
          // ignore
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [user]);

  const handleManualRefresh = async () => {
    const storedRefresh = localStorage.getItem("refreshToken");
    if (!storedRefresh) {
      setRefreshMessage("No refresh token available in storage.");
      return;
    }

    setRefreshing(true);
    setRefreshMessage("");
    try {
      const { data } = await authApi.refresh(storedRefresh);
      tokenStore.set(data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      updateDetails();
      setRefreshMessage("Token rotated successfully! Old refresh token revoked.");
    } catch (err) {
      const msg = err.response?.data || "Refresh failed";
      setRefreshMessage(`Refresh failed: ${typeof msg === "string" ? msg : JSON.stringify(msg)}`);
    } finally {
      setRefreshing(false);
    }
  };

  const formatSeconds = (sec) => {
    if (sec === null || sec === undefined) return "—";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s < 10 ? "0" : ""}${s}s`;
  };

  return (
    <div className="dev-card">
      <div className="dev-card-header">
        <div className="dev-card-title-group">
          <span className="dev-chip">Security Inspector</span>
          <h3 className="dev-card-title">Dual-Token State & Session Inspector</h3>
        </div>
        <button
          type="button"
          className="dev-btn dev-btn-sm"
          onClick={handleManualRefresh}
          disabled={refreshing}
        >
          {refreshing ? "Rotating..." : "🔄 Test Token Rotation"}
        </button>
      </div>

      {refreshMessage && (
        <div className="dev-banner-note">
          {refreshMessage}
        </div>
      )}

      <div className="dev-grid-two">
        <div className="dev-subcard">
          <div className="dev-subcard-title">
            <span>Access Token (Short-Lived)</span>
            <span className="dev-tag dev-tag-memory">In-Memory Closure (XSS-Safe)</span>
          </div>
          <div className="dev-kv-list">
            <div className="dev-kv-row">
              <span className="dev-k">Status:</span>
              <span className="dev-v font-mono">{tokenDetails ? "Active" : "None"}</span>
            </div>
            <div className="dev-kv-row">
              <span className="dev-k">Time to Expiry:</span>
              <span className="dev-v font-mono text-bold">
                {formatSeconds(timeLeft)}
              </span>
            </div>
            <div className="dev-kv-row">
              <span className="dev-k">Algorithm:</span>
              <span className="dev-v font-mono">HS256 (HMAC + SHA256)</span>
            </div>
            <div className="dev-kv-row">
              <span className="dev-k">Decoded Claims:</span>
            </div>
            <pre className="dev-code-block dev-code-sm">
              {tokenDetails
                ? JSON.stringify(tokenDetails.payload, null, 2)
                : "// No active token"}
            </pre>
          </div>
        </div>

        <div className="dev-subcard">
          <div className="dev-subcard-title">
            <span>Refresh Token (Long-Lived)</span>
            <span className="dev-tag dev-tag-storage">localStorage (Rotated on Use)</span>
          </div>
          <div className="dev-kv-list">
            <div className="dev-kv-row">
              <span className="dev-k">Lifecycle:</span>
              <span className="dev-v">7 Days (Rotates & Invalids on Refresh)</span>
            </div>
            <div className="dev-kv-row">
              <span className="dev-k">Replay Defense:</span>
              <span className="dev-v">Revoked Token Blacklist in MongoDB</span>
            </div>
            <div className="dev-kv-row">
              <span className="dev-k">Storage Key:</span>
              <span className="dev-v font-mono">localStorage.getItem(&quot;refreshToken&quot;)</span>
            </div>
            <div className="dev-kv-row">
              <span className="dev-k">Token Preview:</span>
            </div>
            <div className="dev-token-preview font-mono">
              {localStorage.getItem("refreshToken")
                ? `${localStorage.getItem("refreshToken").slice(0, 36)}...`
                : "// Not stored"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
