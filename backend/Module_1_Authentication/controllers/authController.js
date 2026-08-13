const User = require("../../Shared_Core/models/User");
const {
  generatePin,
  generateStrongPassword,
  generateUsernameSuggestions,
  validatePassword,
  validateGmail,
  generateToken,
  getPinExpiry,
} = require("../../Shared_Core/utils/helpers");
const { sendVerificationPin, sendPasswordResetPin } = require("../utils/email");
const { createAuditLog } = require("../../Module_2_User_Management/utils/audit");

const MAX_PIN_ATTEMPTS = parseInt(process.env.MAX_PIN_ATTEMPTS || 5);

exports.generatePassword = (req, res) => {
  const password = generateStrongPassword();
  res.status(200).json({ success: true, password });
};

exports.checkUsername = async (req, res) => {
  const { username } = req.params;

  const exists = await User.findOne({ username: username.toLowerCase() });

  if (!exists) {
    return res.status(200).json({ success: true, available: true });
  }

  const suggestions = generateUsernameSuggestions(username.toLowerCase());
  const availableSuggestions = [];

  for (const suggestion of suggestions) {
    const taken = await User.findOne({ username: suggestion });
    if (!taken) availableSuggestions.push(suggestion);
  }

  res.status(200).json({
    success: true,
    available: false,
    message: "Username already taken",
    suggestions: availableSuggestions,
  });
};

exports.register = async (req, res, next) => {
  try {
    const { fullName, username, email, password } = req.body;

    if (!fullName || !username || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!validateGmail(email)) {
      return res.status(400).json({ success: false, message: "Only Gmail addresses are allowed" });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters with uppercase, lowercase, number, and special character",
      });
    }

    const existingUsername = await User.findOne({ username: username.toLowerCase() });
    if (existingUsername) {
      const suggestions = generateUsernameSuggestions(username.toLowerCase());
      return res.status(400).json({
        success: false,
        message: "Username already taken",
        suggestions,
      });
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const pin = generatePin();
    const pinExpiry = getPinExpiry();

    const user = await User.create({
      fullName,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password,
      verificationPin: pin,
      verificationPinExpiry: pinExpiry,
    });

    await sendVerificationPin(email, pin);
    await createAuditLog(req, "REGISTER", user._id, user.username);

    res.status(201).json({
      success: true,
      message: "Registration successful. Please check your email for the verification PIN.",
      userId: user._id,
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const { userId, pin } = req.body;

    if (!userId || !pin) {
      return res.status(400).json({ success: false, message: "User ID and PIN are required" });
    }

    const user = await User.findById(userId).select(
      "+verificationPin +verificationPinExpiry"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: "Account already verified" });
    }

    if (user.verificationPinAttempts >= MAX_PIN_ATTEMPTS) {
      await createAuditLog(req, "ACCOUNT_LOCKED", user._id, user.username, "Max PIN attempts reached");
      return res.status(429).json({
        success: false,
        message: "Maximum attempts reached. Please request a new PIN.",
      });
    }

    if (!user.verificationPin || user.verificationPinExpiry < new Date()) {
      return res.status(400).json({ success: false, message: "PIN expired. Please request a new one." });
    }

    if (user.verificationPin !== pin) {
      user.verificationPinAttempts += 1;
      await user.save();
      await createAuditLog(req, "PIN_ATTEMPT_FAILED", user._id, user.username);
      return res.status(400).json({
        success: false,
        message: "Invalid PIN",
        attemptsLeft: MAX_PIN_ATTEMPTS - user.verificationPinAttempts,
      });
    }

    user.isVerified = true;
    user.verificationPin = undefined;
    user.verificationPinExpiry = undefined;
    user.verificationPinAttempts = 0;
    await user.save();

    await createAuditLog(req, "EMAIL_VERIFIED", user._id, user.username);

    res.status(200).json({ success: true, message: "Email verified successfully. You can now log in." });
  } catch (error) {
    next(error);
  }
};

exports.resendVerificationPin = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ success: false, message: "Account already verified" });
    }

    const pin = generatePin();
    const pinExpiry = getPinExpiry();

    user.verificationPin = pin;
    user.verificationPinExpiry = pinExpiry;
    user.verificationPinAttempts = 0;
    await user.save();

    await sendVerificationPin(user.email, pin);
    await createAuditLog(req, "PIN_RESENT", user._id, user.username);

    res.status(200).json({ success: true, message: "Verification PIN resent to your email." });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password, rememberMe } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username and password are required" });
    }

    const user = await User.findOne({ username: username.toLowerCase() }).select("+password");

    if (!user) {
      await createAuditLog(req, "LOGIN_FAILED", null, username, "User not found");
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      await createAuditLog(req, "LOGIN_FAILED", user._id, user.username, "Wrong password");
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
        userId: user._id,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: "Account is deactivated." });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, rememberMe);

    await createAuditLog(req, "LOGIN", user._id, user.username);

    const dashboardMap = {
      SuperAdmin: "/superadmin/dashboard",
      SubAdmin: "/admin/dashboard",
      CompanyAdmin: "/company/dashboard",
      Employee: "/employee/dashboard",
    };

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      redirectTo: dashboardMap[user.role],
    });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    await createAuditLog(req, "LOGOUT", req.user._id, req.user.username);
    res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { identifier } = req.body;

    if (!identifier) {
      return res.status(400).json({ success: false, message: "Username or email is required" });
    }

    const user = await User.findOne({
      $or: [
        { username: identifier.toLowerCase() },
        { email: identifier.toLowerCase() },
      ],
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If the account exists, a PIN has been sent to the registered email.",
      });
    }

    const pin = generatePin();
    const pinExpiry = getPinExpiry();

    user.passwordResetPin = pin;
    user.passwordResetPinExpiry = pinExpiry;
    user.passwordResetPinAttempts = 0;
    await user.save();

    await sendPasswordResetPin(user.email, pin);
    await createAuditLog(req, "PASSWORD_RESET_REQUESTED", user._id, user.username);

    res.status(200).json({
      success: true,
      message: "If the account exists, a PIN has been sent to the registered email.",
      userId: user._id,
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyResetPin = async (req, res, next) => {
  try {
    const { userId, pin } = req.body;

    if (!userId || !pin) {
      return res.status(400).json({ success: false, message: "User ID and PIN are required" });
    }

    const user = await User.findById(userId).select(
      "+passwordResetPin +passwordResetPinExpiry"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.passwordResetPinAttempts >= MAX_PIN_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Maximum attempts reached. Please request a new PIN.",
      });
    }

    if (!user.passwordResetPin || user.passwordResetPinExpiry < new Date()) {
      return res.status(400).json({ success: false, message: "PIN expired. Please request a new one." });
    }

    if (user.passwordResetPin !== pin) {
      user.passwordResetPinAttempts += 1;
      await user.save();
      await createAuditLog(req, "PIN_ATTEMPT_FAILED", user._id, user.username);
      return res.status(400).json({
        success: false,
        message: "Invalid PIN",
        attemptsLeft: MAX_PIN_ATTEMPTS - user.passwordResetPinAttempts,
      });
    }

    res.status(200).json({ success: true, message: "PIN verified. You may now reset your password.", userId });
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { userId, pin, newPassword } = req.body;

    if (!userId || !pin || !newPassword) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters with uppercase, lowercase, number, and special character",
      });
    }

    const user = await User.findById(userId).select(
      "+passwordResetPin +passwordResetPinExpiry"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.passwordResetPin || user.passwordResetPinExpiry < new Date()) {
      return res.status(400).json({ success: false, message: "PIN expired. Please request a new one." });
    }

    if (user.passwordResetPin !== pin) {
      return res.status(400).json({ success: false, message: "Invalid PIN" });
    }

    user.password = newPassword;
    user.passwordResetPin = undefined;
    user.passwordResetPinExpiry = undefined;
    user.passwordResetPinAttempts = 0;
    await user.save();

    await createAuditLog(req, "PASSWORD_RESET_SUCCESS", user._id, user.username);

    res.status(200).json({ success: true, message: "Password reset successfully. You can now log in." });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};
