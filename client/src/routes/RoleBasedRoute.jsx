import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/**
 * Wraps a page and enforces role-level access.
 * allowedRoles — array of roles permitted to view this page.
 * Unauthorized users are sent to /unauthorized.
 */
export default function RoleBasedRoute({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
