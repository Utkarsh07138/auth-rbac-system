import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const getDashboard = (role) => {
    if (role === "admin")   return "/admin";
    if (role === "manager") return "/manager-dashboard";
    return "/user-dashboard";
  };

  return (
    <div className="error-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="error-card">
        <div className="error-code">403</div>
        <h1 className="error-title">Access Denied</h1>
        <p className="error-message">
          You don&apos;t have permission to view this page.
          {user && (
            <> Your role (<strong>{user.role}</strong>) is not authorized here.</>
          )}
        </p>
        <div className="error-actions">
          {user ? (
            <button
              className="btn btn-primary"
              onClick={() => navigate(getDashboard(user.role))}
            >
              Go to My Dashboard
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary">Sign In</Link>
          )}
          <Link to="/" className="btn btn-ghost">Home</Link>
        </div>
      </div>
    </div>
  );
}
