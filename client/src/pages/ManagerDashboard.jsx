import DashboardLayout from "../components/DashboardLayout.jsx";
import RoleBadge from "../components/RoleBadge.jsx";
import ApiTester from "../components/ApiTester.jsx";
import TokenInspector from "../components/TokenInspector.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const PERMISSIONS = [
  "Access Manager Dashboard",
  "Access User Dashboard",
  "View team members",
  "Manage team tasks",
];

const METRICS = [
  { label: "Team Members",  value: "8", icon: "👥" },
  { label: "Open Tasks",    value: "14", icon: "📋" },
  { label: "Completed",     value: "32", icon: "✅" },
];

export default function ManagerDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manager Dashboard</h1>
          <p className="page-subtitle">Team overview and operational controls</p>
        </div>
        <RoleBadge role={user?.role} />
      </div>

      <div className="stats-grid stats-grid--3">
        {METRICS.map((m) => (
          <div className="stat-card" key={m.label}>
            <span className="stat-icon">{m.icon}</span>
            <div className="stat-body">
              <p className="stat-value">{m.value}</p>
              <p className="stat-label">{m.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="content-grid">
        <div className="info-card">
          <h2 className="card-title">📊 Manager Privileges</h2>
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

