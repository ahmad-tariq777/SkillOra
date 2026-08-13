import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import cn from "classnames";
import { FaKey, FaSpinner } from "react-icons/fa";
import AuthLayout from "../components/AuthLayout";
import PinInput from "../components/PinInput";
import { verifyResetPinApi } from "../api/authApi";
import "../styles/Auth.css"

const VerifyResetPin = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { userId } = location.state || {};

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) {
      navigate("/forgot-password");
    }
  }, [userId, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (pin.length !== 6) {
      setError("Please enter the full 6 digit PIN");
      return;
    }

    setLoading(true);
    try {
      await verifyResetPinApi({ userId, pin });
      navigate("/reset-password", { state: { userId, pin } });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid PIN");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Enter Reset Code" subtitle="Check your email for the PIN we sent you">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-error-banner">{error}</div>}

        <div className="auth-pin-section">
          <FaKey className="auth-pin-icon" />
          <PinInput length={6} value={pin} onChange={setPin} />
        </div>

        <button
          type="submit"
          className={cn("auth-submit-btn", { "auth-submit-btn-loading": loading })}
          disabled={loading}
        >
          {loading ? <FaSpinner className="auth-spin" /> : "Verify Code"}
        </button>

        <p className="auth-footer-text">
          <Link to="/forgot-password" className="auth-footer-link">Request a new PIN</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default VerifyResetPin;
