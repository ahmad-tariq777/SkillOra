const AuditLog = require("../models/AuditLog");

const createAuditLog = async (req, action, userId = null, username = null, details = null) => {
  try {
    await AuditLog.create({
      userId,
      username,
      action,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers["user-agent"],
      details,
    });
  } catch (err) {
    console.error("Audit log error:", err.message);
  }
};

module.exports = { createAuditLog };
