import DashboardLayout from "../components/DashboardLayout.jsx";
import RoleBadge from "../components/RoleBadge.jsx";
import ApiTester from "../components/ApiTester.jsx";
import TokenInspector from "../components/TokenInspector.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const PERMISSIONS = [
  "Access User Dashboard",
  "View personal claims & session",
  "Test role-gated endpoints",
];

export default function UserDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Dashboard</h1>
          <p className="page-subtitle">Personal workspace & API tester</p>
        </div>
        <RoleBadge role={user?.role} />
      </div>

      <div className="welcome-banner">
        <div className="welcome-avatar">{user?.role?.charAt(0).toUpperCase()}</div>
        <div>
          <h2 className="welcome-title">Standard Tier Active</h2>
          <p className="welcome-sub">
            Your session is secured via in-memory access tokens and rotating refresh tokens. Use the tester below to probe protected endpoints.
          </p>
        </div>
      </div>

      <div className="content-grid">
        <div className="info-card">
          <h2 className="card-title">👤 Your Permissions</h2>
          <ul className="perm-list">
            {PERMISSIONS.map((p) => (
              <li key={p} className="perm-item">
                <span className="perm-check">✓</span> {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="info-card">
          <h2 className="card-title">🔐 Session Info</h2>
          <div className="session-info">
            <div className="session-row">
              <span className="session-key">User ID</span>
              <span className="session-val mono">{user?.id ?? "—"}</span>
            </div>
            <div className="session-row">
              <span className="session-key">Role</span>
              <span className="session-val"><RoleBadge role={user?.role} /></span>
            </div>
            <div className="session-row">
              <span className="session-key">Access Token</span>
              <span className="session-val tag tag--green">In Memory (XSS-Safe) ✓</span>
            </div>
            <div className="session-row">
              <span className="session-key">Refresh Token</span>
              <span className="session-val tag tag--blue">Rotated on Use ✓</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <TokenInspector />
        <ApiTester />
      </div>
    </DashboardLayout>
  );
}

