
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Zap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import "../styles/admin_login.css";
import { adminLogin } from "../api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      await adminLogin(email.trim(), password, remember);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="login-glow glow-one" />
      <div className="login-glow glow-two" />

      <div className="login-container">
        <div className="login-brand">
          <div className="brand-icon">
            <Zap size={30} fill="currentColor" />
          </div>

          <h1>
            EV<span>Connect</span>
          </h1>
          <p>ADMINISTRATION PORTAL</p>
        </div>

        <div className="login-card">
          <div className="security-icon">
            <ShieldCheck size={27} />
          </div>

          <h2>Welcome Back</h2>
          <p className="login-description">
            Sign in to access your administration dashboard.
          </p>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="admin-email">Email Address</label>
              <div className="input-wrapper">
                <Mail size={19} />
                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@evconnect.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="admin-password">Password</label>
              <div className="input-wrapper">
                <Lock size={19} />
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="forgot-password"
                onClick={() =>
                  setError(
                    "Please contact your system administrator to reset your password."
                  )
                }
              >
                Forgot password?
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <button type="submit" className="login-button">
              Sign In
              <ArrowRight size={19} />
            </button>
          </form>

          <div className="login-security">
            <ShieldCheck size={16} />
            <span>Authorized administrators only</span>
          </div>
        </div>

        <p className="login-footer">
          © 2026 EVConnect. All rights reserved.
        </p>
      </div>
    </div>
  );
}
