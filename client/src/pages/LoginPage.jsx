import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname;

  const getRoleRedirect = (role) => {
    if (role === "admin") return "/admin";
    if (role === "manager") return "/manager-dashboard";
    return "/user-dashboard";
  };

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      const { role } = jwtDecode(data.accessToken);
      navigate(from ?? getRoleRedirect(role), { replace: true });
    } catch (err) {
      const msg = err.response?.data;
      setError(typeof msg === "string" ? msg : "Login failed. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card-header">
          <Link to="/" className="auth-logo">
            <span>🔐</span> AuthRBAC
          </Link>
          <h1 className="auth-title">Sign In</h1>
          <p className="auth-subtitle">Enter your credentials to obtain JWT sessions</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email address</label>
            <input
              id="email"
              type="email"
              name="email"
              className="form-input"
              placeholder="user@example.com"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              className="form-input"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? <span className="spinner-sm" /> : "Authenticate"}
          </button>
        </form>

        <div className="auth-hint-box">
          <span className="auth-hint-title">💡 Developer Tip</span>
          <p>
            Rate limiting is active on this endpoint (5 requests per 15 min per IP). Passwords must match the bcrypt salt hash.
          </p>
        </div>

        <p className="auth-footer">
          Need a test account?{" "}
          <Link to="/register" className="auth-link">Register here</Link>
        </p>
      </div>
    </div>
  );
}
