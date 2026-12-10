import { useState } from "react";
import { testEndpointsApi } from "../services/api.js";

const ENDPOINTS = [
  {
    name: "User Endpoint",
    method: "GET",
    path: "/api/user-dashboard",
    allowedRoles: ["user", "manager", "admin"],
    fn: testEndpointsApi.getUser,
  },
  {
    name: "Manager Endpoint",
    method: "GET",
    path: "/api/manager-dashboard",
    allowedRoles: ["manager", "admin"],
    fn: testEndpointsApi.getManager,
  },
  {
    name: "Admin Endpoint",
    method: "GET",
    path: "/api/admin",
    allowedRoles: ["admin"],
    fn: testEndpointsApi.getAdmin,
  },
  {
    name: "User Directory API",
    method: "GET",
    path: "/api/users",
    allowedRoles: ["admin"],
    fn: testEndpointsApi.getUsers,
  },
  {
    name: "Health Probe",
    method: "GET",
    path: "/api/health",
    allowedRoles: ["public"],
    fn: testEndpointsApi.getHealth,
  },
];

export default function ApiTester() {
  const [activeRequest, setActiveRequest] = useState(null);
  const [loadingPath, setLoadingPath] = useState(null);

  const handleTest = async (endpoint) => {
    setLoadingPath(endpoint.path);
    const start = performance.now();
    try {
      const response = await endpoint.fn();
      const latency = Math.round(performance.now() - start);
      setActiveRequest({
        endpoint: endpoint.path,
        method: endpoint.method,
        status: response.status,
        statusText: response.statusText || "OK",
        latency,
        data: response.data,
        success: true,
        timestamp: new Date().toLocaleTimeString(),
      });
    } catch (err) {
      const latency = Math.round(performance.now() - start);
      const status = err.response?.status || 500;
      const statusText = err.response?.statusText || "Error";
      const data = err.response?.data || err.message;
      setActiveRequest({
        endpoint: endpoint.path,
        method: endpoint.method,
        status,
        statusText,
        latency,
        data,
        success: false,
        timestamp: new Date().toLocaleTimeString(),
      });
    } finally {
      setLoadingPath(null);
    }
  };

  return (
    <div className="dev-card">
      <div className="dev-card-header">
        <div className="dev-card-title-group">
          <span className="dev-chip">API Console</span>
          <h3 className="dev-card-title">Live RBAC & Endpoint Tester</h3>
        </div>
        <span className="dev-subtitle-note">
          Test server-side authorization enforcement in real time
        </span>
      </div>

      <div className="dev-api-button-grid">
        {ENDPOINTS.map((ep) => {
          const isLoading = loadingPath === ep.path;
          return (
            <button
              key={ep.path}
              type="button"
              className="dev-btn dev-btn-endpoint"
              onClick={() => handleTest(ep)}
              disabled={isLoading}
            >
              <div className="dev-btn-left">
                <span className={`http-badge http-${ep.method.toLowerCase()}`}>
                  {ep.method}
                </span>
                <span className="dev-btn-path">{ep.path}</span>
              </div>
              <span className="dev-btn-roles">
                {ep.allowedRoles.join(", ")}
              </span>
            </button>
          );
        })}
      </div>

      {activeRequest && (
        <div className="dev-response-container">
          <div className="dev-response-meta">
            <div className="dev-response-meta-left">
              <span
                className={`dev-status-pill ${
                  activeRequest.success
                    ? "status-200"
                    : activeRequest.status === 403
                    ? "status-403"
                    : "status-error"
                }`}
              >
                {activeRequest.status} {activeRequest.statusText}
              </span>
              <span className="dev-response-info">
                {activeRequest.method} {activeRequest.endpoint}
              </span>
            </div>
            <div className="dev-response-meta-right">
              <span className="dev-latency">{activeRequest.latency}ms</span>
              <span className="dev-timestamp">{activeRequest.timestamp}</span>
            </div>
          </div>

          <pre className="dev-code-block">
            {typeof activeRequest.data === "object"
              ? JSON.stringify(activeRequest.data, null, 2)
              : String(activeRequest.data)}
          </pre>
        </div>
      )}
    </div>
  );
}
