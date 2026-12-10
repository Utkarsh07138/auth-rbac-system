import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import RoleBadge from "./RoleBadge.jsx";

const NAV_LINKS = {
  admin:   [
    { to: "/admin",            label: "Admin Dashboard",   icon: "🛡️" },
    { to: "/manager-dashboard",label: "Manager Dashboard", icon: "📊" },
    { to: "/user-dashboard",   label: "User Dashboard",    icon: "👤" },
  ],
  manager: [
    { to: "/manager-dashboard", label: "Manager Dashboard", icon: "📊" },
    { to: "/user-dashboard",    label: "User Dashboard",    icon: "👤" },
  ],
  user: [
    { to: "/user-dashboard", label: "User Dashboard", icon: "👤" },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = NAV_LINKS[user?.role] ?? [];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">🔐</span>
          <span className="logo-text">AuthRBAC</span>
        </div>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.role?.charAt(0).toUpperCase()}
        </div>
        <div className="user-meta">
          <span className="user-id">User #{user?.id?.slice(-6)}</span>
          <RoleBadge role={user?.role} />
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">Navigation</p>
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link--active" : ""}`
            }
          >
            <span className="nav-icon">{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={handleLogout}>
          <span>⏻</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
