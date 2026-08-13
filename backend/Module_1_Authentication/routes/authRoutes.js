const express = require("express");
const router = express.Router();
const {
  register,
  verifyEmail,
  resendVerificationPin,
  login,
  logout,
  forgotPassword,
  verifyResetPin,
  resetPassword,
  generatePassword,
  checkUsername,
  getMe,
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { loginLimiter, registerLimiter, pinLimiter } = require("../middleware/rateLimiter");

router.get("/generate-password", generatePassword);
router.get("/check-username/:username", checkUsername);

router.post("/register", registerLimiter, register);
router.post("/verify-email", pinLimiter, verifyEmail);
router.post("/resend-verification-pin", pinLimiter, resendVerificationPin);

router.post("/login", loginLimiter, login);
router.post("/logout", protect, logout);

router.post("/forgot-password", pinLimiter, forgotPassword);
router.post("/verify-reset-pin", pinLimiter, verifyResetPin);
router.post("/reset-password", resetPassword);

router.get("/me", protect, getMe);

module.exports = router;
