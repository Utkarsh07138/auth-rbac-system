import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-logo">
          <span className="logo-icon">🔐</span>
          <span className="logo-text">AuthRBAC <span className="dev-version-tag">v1.0 Microservice</span></span>
        </div>
        <div className="landing-header-links">
          <Link to="/login" className="btn btn-ghost">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Create Test Account</Link>
        </div>
      </header>

      <main className="landing-hero">
        <div className="hero-tag">Backend Engineer Portfolio Project</div>
        <h1 className="hero-title">
          Auth &amp; RBAC Microservice
        </h1>
        <p className="hero-subtitle">
          Engineered with Node.js, Express, MongoDB, and React. Implements dual-token rotation, in-memory XSS mitigation, asynchronous Axios retry queuing, and strict role hierarchy enforcement.
        </p>

        <div className="hero-actions">
          <Link to="/login" className="btn btn-primary btn-lg">
            Launch Developer Console →
          </Link>
          <Link to="/register" className="btn btn-secondary btn-lg">
            Register Account
          </Link>
        </div>

        <div className="spec-table-container">
          <h3 className="spec-table-title">System Architecture &amp; Security Specs</h3>
          <table className="dev-table">
            <thead>
              <tr>
                <th>Security Concern</th>
                <th>Implementation Pattern</th>
                <th>Target Threat Mitigated</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Token Theft via XSS</strong></td>
                <td>In-memory access token storage (JavaScript closure)</td>
                <td>Malicious scripts cannot read tokens from localStorage/cookies</td>
              </tr>
              <tr>
                <td><strong>Stale Token Replay</strong></td>
                <td>Refresh token rotation + MongoDB revocation blacklist</td>
                <td>Compromised refresh tokens cannot be re-used after rollover</td>
              </tr>
              <tr>
                <td><strong>Brute-Force Attacks</strong></td>
                <td>Express IP-based rate limiting (5 attempts / 15m)</td>
                <td>Credential stuffing &amp; dictionary password guessing</td>
              </tr>
              <tr>
                <td><strong>Session Desync</strong></td>
                <td>Axios response interceptor with pending promise queue</td>
                <td>Concurrent 401s replayed seamlessly with zero race condition</td>
              </tr>
              <tr>
                <td><strong>Privilege Escalation</strong></td>
                <td>Decoupled middleware + self-demotion safety guard</td>
                <td>Unauthorized route access &amp; accidental admin lockouts</td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
