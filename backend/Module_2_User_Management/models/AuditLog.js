const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    username: String,
    action: {
      type: String,
      enum: [
        // Auth actions (existing)
        "REGISTER",
        "LOGIN",
        "LOGOUT",
        "LOGIN_FAILED",
        "EMAIL_VERIFIED",
        "PIN_RESENT",
        "PASSWORD_RESET_REQUESTED",
        "PASSWORD_RESET_SUCCESS",
        "PIN_ATTEMPT_FAILED",
        "ACCOUNT_LOCKED",
        // Module 2 - User Management actions
        "ROLE_CHANGED",
        "ACCOUNT_ACTIVATED",
        "ACCOUNT_DEACTIVATED",
        "USER_DELETED",
        "ANNOUNCEMENT_POSTED",
        "MESSAGE_SENT",
      ],
      required: true,
    },
    ipAddress: String,
    userAgent: String,
    details: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
