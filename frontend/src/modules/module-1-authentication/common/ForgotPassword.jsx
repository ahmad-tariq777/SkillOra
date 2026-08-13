import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import cn from "classnames";
import { FaUserShield, FaSpinner, FaArrowLeft } from "react-icons/fa";
import AuthLayout from "../components/AuthLayout";
import { forgotPasswordApi } from "../api/authApi";
import "../styles/Auth.css"
const ForgotPassword = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await forgotPasswordApi({ identifier });
      if (res.data.userId) {
        navigate("/verify-reset-pin", { state: { userId: res.data.userId } });
      } else {
        setError("If the account exists, a PIN has been sent to the registered email.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Forgot Password" subtitle="Enter your username or Gmail to receive a reset PIN">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-error-banner">{error}</div>}

        <div className="auth-input-group">
          <label className="auth-label">Username or Email</label>
          <div className="auth-input-wrapper">
            <FaUserShield className="auth-input-icon" />
            <input
              type="text"
              className="auth-input"
              placeholder="ahmad or ahmad@gmail.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className={cn("auth-submit-btn", { "auth-submit-btn-loading": loading })}
          disabled={loading}
        >
          {loading ? <FaSpinner className="auth-spin" /> : "Send Reset PIN"}
        </button>

        <Link to="/login" className="auth-back-link">
          <FaArrowLeft />
          <span>Back to login</span>
        </Link>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
