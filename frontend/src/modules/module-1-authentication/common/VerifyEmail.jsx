import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import cn from "classnames";
import { FaEnvelopeOpenText, FaSpinner, FaRedo } from "react-icons/fa";
import AuthLayout from "../components/AuthLayout";
import PinInput from "../components/PinInput";
import { verifyEmailApi, resendVerificationPinApi } from "../api/authApi";
import "../styles/Auth.css"

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userId, email } = location.state || {};

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!userId) {
      navigate("/register");
    }
  }, [userId, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (pin.length !== 6) {
      setError("Please enter the full 6 digit PIN");
      return;
    }

    setLoading(true);
    try {
      await verifyEmailApi({ userId, pin });
      setMessage("Email verified successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");
    setResending(true);
    try {
      await resendVerificationPinApi({ userId });
      setMessage("A new PIN has been sent to your email.");
      setCooldown(30);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend PIN");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify Your Email"
      subtitle={email ? `We sent a code to ${email}` : "Enter the verification code sent to your email"}
    >
      <form className="auth-form" onSubmit={handleVerify}>
        {error && <div className="auth-error-banner">{error}</div>}
        {message && <div className="auth-success-banner">{message}</div>}

        <div className="auth-pin-section">
          <FaEnvelopeOpenText className="auth-pin-icon" />
          <PinInput length={6} value={pin} onChange={setPin} />
        </div>

        <button
          type="submit"
          className={cn("auth-submit-btn", { "auth-submit-btn-loading": loading })}
          disabled={loading}
        >
          {loading ? <FaSpinner className="auth-spin" /> : "Verify Account"}
        </button>

        <button
          type="button"
          className={cn("auth-resend-btn", { "auth-resend-btn-disabled": cooldown > 0 })}
          onClick={handleResend}
          disabled={resending || cooldown > 0}
        >
          <FaRedo className={cn({ "auth-spin": resending })} />
          <span>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend PIN"}</span>
        </button>

        <p className="auth-footer-text">
          Wrong account? <Link to="/register" className="auth-footer-link">Register again</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default VerifyEmail;
