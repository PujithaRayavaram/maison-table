
import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  Utensils,
  ArrowRight,
  Eye,
  EyeOff,
} from "lucide-react";
import { motion } from "framer-motion";
import { registerCustomer } from "../services/api";

function Register({ onLogin, onHome }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.password !== confirmPassword) {
      setError("Passwords do not match. Please check again.");
      return;
    }

    setLoading(true);

    try {
      await registerCustomer(form);

      setSuccess("Account created successfully! You can now sign in.");

      setForm({
        fullName: "",
        email: "",
        phone: "",
        password: "",
      });

      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
    } catch (err) {
      console.error("Registration error:", err);
      console.error("Backend response:", err.response?.data);

      const responseData = err.response?.data;

      const message =
        responseData?.message ||
        responseData?.error ||
        (typeof responseData === "string" ? responseData : "") ||
        (responseData ? JSON.stringify(responseData) : "") ||
        err.message ||
        "Registration failed. Please try again.";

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
          <h1>Your table.<br />Your story.</h1>
          <p>
            Create an account to reserve your next dining experience.
          </p>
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

          <h2>Create an account.</h2>

          <p className="auth-subtitle">
            Join Maison Table and manage your reservations.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="fullName">Full name</label>
            <div className="input-wrapper">
              <User size={18} />
              <input
                id="fullName"
                name="fullName"
                placeholder="Enter your full name"
                autoComplete="name"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="registerEmail">Email address</label>
            <div className="input-wrapper">
              <Mail size={18} />
              <input
                id="registerEmail"
                name="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="phone">Phone number</label>
            <div className="input-wrapper">
              <Phone size={18} />
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                autoComplete="tel"
                value={form.phone}
                onChange={handleChange}
                required
              />
            </div>

            <label htmlFor="registerPassword">Password</label>
            <div className="input-wrapper">
              <LockKeyhole size={18} />
              <input
                id="registerPassword"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                autoComplete="new-password"
                minLength={8}
                value={form.password}
                onChange={handleChange}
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

            <label htmlFor="confirmPassword">Confirm password</label>
            <div className="input-wrapper">
              <LockKeyhole size={18} />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword((previous) => !previous)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {error && (
              <p className="auth-error">{error}</p>
            )}

            {success && (
              <p className="auth-success">{success}</p>
            )}

            <button
              type="submit"
              className="primary-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button type="button" onClick={onLogin}>
              Sign in
            </button>
          </p>

          {success && (
            <button
              type="button"
              className="primary-btn"
              onClick={onLogin}
            >
              Go to Sign In <ArrowRight size={18} />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default Register;
