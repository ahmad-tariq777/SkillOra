import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import cn from "classnames";
import { FaLock, FaEye, FaEyeSlash, FaSpinner, FaCheckCircle } from "react-icons/fa";
import AuthLayout from "../components/AuthLayout";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter";
import { resetPasswordApi } from "../api/authApi";
import "../styles/Auth.css"

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userId, pin } = location.state || {};

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId || !pin) {
      navigate("/forgot-password");
    }
  }, [userId, pin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await resetPasswordApi({ userId, pin, newPassword });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <AuthLayout title="Password Reset" subtitle="You can now log in with your new password">
        <div className="auth-success-state">
          <FaCheckCircle className="auth-success-icon" />
          <p>Redirecting you to login...</p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set New Password" subtitle="Create a strong password for your account">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-error-banner">{error}</div>}

        <div className="auth-input-group">
          <label className="auth-label">New Password</label>
          <div className="auth-input-wrapper">
            <FaLock className="auth-input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              className="auth-input"
              placeholder="M@rk2026!"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="auth-input-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <PasswordStrengthMeter password={newPassword} />
        </div>

        <div className="auth-input-group">
          <label className="auth-label">Confirm Password</label>
          <div className="auth-input-wrapper">
            <FaLock className="auth-input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              className="auth-input"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className={cn("auth-submit-btn", { "auth-submit-btn-loading": loading })}
          disabled={loading}
        >
          {loading ? <FaSpinner className="auth-spin" /> : "Reset Password"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
