
import { useState } from "react";
import {
  ArrowRight,
  Mail,
  LockKeyhole,
  Utensils,
  Eye,
  EyeOff,
} from "lucide-react";
import { motion } from "framer-motion";
import { loginCustomer } from "../services/api";

function Login({ onRegister, onHome, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const customer = await loginCustomer({ email, password });

      localStorage.setItem("token", customer.token);
      localStorage.setItem("role", customer.role);
      localStorage.setItem("customerId", customer.customerId);

      setSuccess(`Welcome back, ${customer.fullName}!`);

      onLoginSuccess?.(customer);
    } catch (err) {
      console.error("Login error:", err);
      console.error("Backend response:", err.response?.data);

      const responseData = err.response?.data;

      const message =
        responseData?.message ||
        responseData?.error ||
        (typeof responseData === "string" ? responseData : "") ||
        (responseData ? JSON.stringify(responseData) : "") ||
        "Login failed. Please check your credentials.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-image">
        <div className="auth-image-content">
          <span className="eyebrow">MAISON TABLE</span>
          <h1>Good food.<br />Great moments.</h1>
          <p>Your perfect dining experience starts here.</p>
        </div>
      </div>

      <motion.div
        className="auth-panel"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-form-container">
          <button
            type="button"
            className="brand auth-brand"
            onClick={onHome}
          >
            <span className="brand-icon">
              <Utensils size={22} />
            </span>
            <span>Maison <b>Table</b></span>
          </button>

          <h2>Welcome back.</h2>
          <p className="auth-subtitle">
            Sign in to manage your table reservations.
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <div className="input-wrapper">
              <Mail size={18} />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <LockKeyhole size={18} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}

            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            New to Maison Table?{" "}
            <button type="button" onClick={onRegister}>
              Create an account
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;
