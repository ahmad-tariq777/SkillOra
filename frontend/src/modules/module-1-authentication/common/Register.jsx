import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import cn from "classnames";
import {
  FaUser,
  FaAt,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaMagic,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
} from "react-icons/fa";
import AuthLayout from "../components/AuthLayout";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter";
import { registerApi, checkUsernameApi, generatePasswordApi } from "../api/authApi";
import "../styles/Auth.css"

const Register = () => {
  const navigate = useNavigate();
  const debounceRef = useRef(null);

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!formData.username) {
      setUsernameStatus(null);
      setUsernameSuggestions([]);
      return;
    }

    setCheckingUsername(true);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await checkUsernameApi(formData.username.toLowerCase());
        if (res.data.available) {
          setUsernameStatus("available");
          setUsernameSuggestions([]);
        } else {
          setUsernameStatus("taken");
          setUsernameSuggestions(res.data.suggestions || []);
        }
      } catch (err) {
        setUsernameStatus(null);
      } finally {
        setCheckingUsername(false);
      }
    }, 500);

    return () => clearTimeout(debounceRef.current);
  }, [formData.username]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGeneratePassword = async () => {
    setGenerating(true);
    try {
      const res = await generatePasswordApi();
      setFormData((prev) => ({ ...prev, password: res.data.password }));
      setShowPassword(true);
    } catch (err) {
      setError("Failed to generate password");
    } finally {
      setGenerating(false);
    }
  };

  const applySuggestion = (suggestion) => {
    setFormData((prev) => ({ ...prev, username: suggestion }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (usernameStatus === "taken") {
      setError("Please choose an available username");
      return;
    }

    setLoading(true);
    try {
      const res = await registerApi(formData);
      navigate("/verify-email", { state: { userId: res.data.userId, email: formData.email } });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
      if (err.response?.data?.suggestions) {
        setUsernameSuggestions(err.response.data.suggestions);
        setUsernameStatus("taken");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join the platform in a few quick steps">
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-error-banner">{error}</div>}

        <div className="auth-input-group">
          <label className="auth-label">Full Name</label>
          <div className="auth-input-wrapper">
            <FaUser className="auth-input-icon" />
            <input
              type="text"
              name="fullName"
              className="auth-input"
              placeholder="Ahmad Khan"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>
        </div>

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
            {checkingUsername && <FaSpinner className="auth-input-status-icon auth-spin" />}
            {!checkingUsername && usernameStatus === "available" && (
              <FaCheckCircle className="auth-input-status-icon auth-status-success" />
            )}
            {!checkingUsername && usernameStatus === "taken" && (
              <FaTimesCircle className="auth-input-status-icon auth-status-error" />
            )}
          </div>
          {usernameStatus === "taken" && usernameSuggestions.length > 0 && (
            <div className="auth-suggestions">
              <span className="auth-suggestions-label">Try:</span>
              {usernameSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="auth-suggestion-chip"
                  onClick={() => applySuggestion(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="auth-input-group">
          <label className="auth-label">Email Address</label>
          <div className="auth-input-wrapper">
            <FaEnvelope className="auth-input-icon" />
            <input
              type="email"
              name="email"
              className="auth-input"
              placeholder="ahmad@gmail.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="auth-input-group">
          <div className="auth-label-row">
            <label className="auth-label">Password</label>
            <button
              type="button"
              className="auth-generate-btn"
              onClick={handleGeneratePassword}
              disabled={generating}
            >
              <FaMagic />
              <span>{generating ? "Generating..." : "Generate Strong Password"}</span>
            </button>
          </div>
          <div className="auth-input-wrapper">
            <FaLock className="auth-input-icon" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              className="auth-input"
              placeholder="M@rk2026!"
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
          <PasswordStrengthMeter password={formData.password} />
        </div>

        <button
          type="submit"
          className={cn("auth-submit-btn", { "auth-submit-btn-loading": loading })}
          disabled={loading}
        >
          {loading ? <FaSpinner className="auth-spin" /> : "Create Account"}
        </button>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login" className="auth-footer-link">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
