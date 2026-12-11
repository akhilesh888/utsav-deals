import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCustomerAuth } from "../context/CustomerAuthContext.jsx";
import "./CustomerLogin.css";

function CustomerLogin() {
  const { login } = useCustomerAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate("/account", { replace: true });
    } catch (error) {
      setError(error.message || "Unable to log in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="customer-login-page">
      <section className="customer-login-card">
        <div className="customer-login-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.1-7 8-7s8 2.6 8 7" />
          </svg>
        </div>

        <h1>Welcome Back!</h1>
        <p className="customer-login-subtitle">
          Login to your UtsavDeals account
        </p>

        <form onSubmit={handleSubmit} className="customer-login-form">
          <div className="customer-login-field">
            <label htmlFor="customer-email">Email Address</label>
            <input
              id="customer-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="customer-login-field">
            <label htmlFor="customer-password">Password</label>

            <div className="customer-password-wrapper">
              <input
                id="customer-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="customer-password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p className="customer-login-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="customer-login-submit"
            disabled={submitting}
          >
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="customer-login-footer">
          <p>New to UtsavDeals?</p>
          <Link to="/register">Create an Account</Link>
        </div>
      </section>
    </main>
  );
}

export default CustomerLogin;
