const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendVerificationPin = async (email, pin) => {
  await transporter.sendMail({
    from: `"Auth System" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Email Verification PIN",
    html: `
      <h2>Email Verification</h2>
      <p>Your verification PIN is:</p>
      <h1 style="letter-spacing: 8px; color: #4F46E5;">${pin}</h1>
      <p>This PIN expires in ${process.env.PIN_EXPIRY_MINUTES} minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  });
};

const sendPasswordResetPin = async (email, pin) => {
  await transporter.sendMail({
    from: `"Auth System" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Password Reset PIN",
    html: `
      <h2>Password Reset</h2>
      <p>Your password reset PIN is:</p>
      <h1 style="letter-spacing: 8px; color: #4F46E5;">${pin}</h1>
      <p>This PIN expires in ${process.env.PIN_EXPIRY_MINUTES} minutes.</p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  });
};

module.exports = { sendVerificationPin, sendPasswordResetPin };
