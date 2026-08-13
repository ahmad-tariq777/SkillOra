import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import cn from "classnames";
import { FaAt, FaLock, FaEye, FaEyeSlash, FaSpinner, FaSignInAlt } from "react-icons/fa";
import AuthLayout from "../components/AuthLayout";
import { loginApi } from "../api/authApi";
import { useAuth } from "../../../shared/context/AuthContext";
import "../styles/Auth.css"

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ username: "", password: "", rememberMe: false });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginApi(formData);
      login(res.data.user, res.data.token);
      navigate(res.data.redirectTo || "/");
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.userId) {
        navigate("/verify-email", { state: { userId: err.response.data.userId } });
        return;
      }
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to continue to your dashboard">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-error-banner">{error}</div>}

        <div className="auth-input-group">
          <label className="auth-label">Username</label>
          <div className="auth-input-wrapper">
            <FaAt className="auth-input-icon" />
            <input
              type="text"
              name="username"
              className="auth-input"
              placeholder="ahmad"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="auth-input-group">
          <label className="auth-label">Password</label>
          <div className="auth-input-wrapper">
            <FaLock className="auth-input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              className="auth-input"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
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
        </div>

        <div className="auth-options-row">
          <label className="auth-checkbox-label">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
            />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="auth-footer-link">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          className={cn("auth-submit-btn", { "auth-submit-btn-loading": loading })}
          disabled={loading}
        >
          {loading ? <FaSpinner className="auth-spin" /> : (
            <>
              <FaSignInAlt />
              <span>Sign In</span>
            </>
          )}
        </button>

        <p className="auth-footer-text">
          Don't have an account? <Link to="/register" className="auth-footer-link">Create one</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
