import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import UnauthorizedPage from "./pages/UnauthorizedPage.jsx";

import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import RoleBasedRoute from "./routes/RoleBasedRoute.jsx";

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={user ? <Navigate to={getDashboard(user.role)} replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to={getDashboard(user.role)} replace /> : <RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Protected — role-gated */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/admin"
          element={
            <RoleBasedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </RoleBasedRoute>
          }
        />
        <Route
          path="/manager-dashboard"
          element={
            <RoleBasedRoute allowedRoles={["admin", "manager"]}>
              <ManagerDashboard />
            </RoleBasedRoute>
          }
        />
        <Route
          path="/user-dashboard"
          element={
            <RoleBasedRoute allowedRoles={["admin", "manager", "user"]}>
              <UserDashboard />
            </RoleBasedRoute>
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function getDashboard(role) {
  if (role === "admin") return "/admin";
  if (role === "manager") return "/manager-dashboard";
  return "/user-dashboard";
}

export default App;
