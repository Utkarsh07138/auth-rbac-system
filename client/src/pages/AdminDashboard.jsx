import { useState, useEffect } from "react";
import DashboardLayout from "../components/DashboardLayout.jsx";
import RoleBadge from "../components/RoleBadge.jsx";
import ApiTester from "../components/ApiTester.jsx";
import TokenInspector from "../components/TokenInspector.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { usersApi } from "../services/api.js";

const STATS = [
  { label: "Total Users",    value: "—", icon: "👥" },
  { label: "Active Sessions",value: "—", icon: "🟢" },
  { label: "Token Events",   value: "—", icon: "🔄" },
  { label: "Blocked Tokens", value: "—", icon: "🚫" },
];

const PERMISSIONS = [
  "Access all dashboards",
  "Manage all users",
  "View audit logs",
  "Configure RBAC policies",
  "Revoke any token",
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      const { data } = await usersApi.getAll();
      setUsers(data);
      STATS[0].value = data.length.toString();
    } catch (err) {
      setError("Failed to fetch users");
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await usersApi.updateRole(userId, newRole);
      // Optimistically update the UI
      setUsers(prev => prev.map(u => 
        u._id === userId ? { ...u, role: newRole } : u
      ));
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to update role";
      alert(msg);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Full system access and control panel</p>
        </div>
        <RoleBadge role={user?.role} />
      </div>

      <div className="stats-grid">
        {STATS.map((s) => (
          <div className="stat-card" key={s.label}>
            <span className="stat-icon">{s.icon}</span>
            <div className="stat-body">
              <p className="stat-value">{s.value}</p>
              <p className="stat-label">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="content-grid">
        
        <div className="info-card" style={{ gridColumn: '1 / -1' }}>
          <h2 className="card-title">👥 Manage Users</h2>
          {error && <div className="alert alert-error" style={{marginBottom: 16}}>{error}</div>}
          
          <div className="table-responsive">
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>Name</th>
                  <th style={{ padding: '12px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>Email</th>
                  <th style={{ padding: '12px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>Current Role</th>
                  <th style={{ padding: '12px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>Update Role</th>
                </tr>
              </thead>
              <tbody>
                {loadingUsers ? (
                  <tr><td colSpan="4" style={{ padding: '24px', textAlign: 'center' }}><span className="spinner-sm" style={{borderColor: 'var(--accent)', borderTopColor: 'transparent'}}></span> Loading users...</td></tr>
                ) : (
                  users.map(u => (
                    <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '16px 8px' }}>{u.name} {user.id === u._id && <span className="tag tag--green">You</span>}</td>
                      <td style={{ padding: '16px 8px' }}>{u.email}</td>
                      <td style={{ padding: '16px 8px' }}><RoleBadge role={u.role} /></td>
                      <td style={{ padding: '16px 8px' }}>
                         <select 
                            className="form-input form-select"
                            style={{ padding: '6px 12px', width: 'auto', fontSize: '0.85rem' }}
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            disabled={user.id === u._id}
                          >
                            <option value="user">User</option>
                            <option value="manager">Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="info-card">
          <h2 className="card-title">🛡️ Admin Privileges</h2>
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
