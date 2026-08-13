const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const generatePin = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateStrongPassword = () => {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const special = "!@#$%^&*()_+-=[]{}|;:,.<>?";
  const all = upper + lower + digits + special;

  let password =
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)] +
    digits[Math.floor(Math.random() * digits.length)] +
    special[Math.floor(Math.random() * special.length)];

  for (let i = 4; i < 12; i++) {
    password += all[Math.floor(Math.random() * all.length)];
  }

  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("");
};

const generateUsernameSuggestions = (username) => {
  return [
    `${username}01`,
    `${username}123`,
    `real${username}`,
    `${username}_official`,
    `${username}${Math.floor(10 + Math.random() * 90)}`,
  ];
};

const validatePassword = (password) => {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&()_+\-=\[\]{}|;:,.<>?#^])[A-Za-z\d@$!%*?&()_+\-=\[\]{}|;:,.<>?#^]{8,}$/;
  return regex.test(password);
};

const validateGmail = (email) => {
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email);
};

const generateToken = (userId, rememberMe = false) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: rememberMe
      ? process.env.JWT_REMEMBER_ME_EXPIRES_IN
      : process.env.JWT_EXPIRES_IN,
  });
};

const getPinExpiry = () => {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + parseInt(process.env.PIN_EXPIRY_MINUTES || 5));
  return expiry;
};

module.exports = {
  generatePin,
  generateStrongPassword,
  generateUsernameSuggestions,
  validatePassword,
  validateGmail,
  generateToken,
  getPinExpiry,
};
