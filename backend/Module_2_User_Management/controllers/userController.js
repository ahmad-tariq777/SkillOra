const User = require("../../Shared_Core/models/User");
const Announcement = require("../models/Announcement");
const Message = require("../models/Message");
const { createAuditLog } = require("../utils/audit");

// ─────────────────────────────────────────────
// 2.1  Search Users
// GET /api/users?search=&role=&status=&page=&limit=
// ─────────────────────────────────────────────
exports.searchUsers = async (req, res) => {
  try {
    const { search, role, status, page = 1, limit = 20 } = req.query;

    const query = { role: { $ne: "SuperAdmin" } }; // SuperAdmin never appears in list

    // Text search across username, fullName, email
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // Role filter
    if (role && ["Employee", "CompanyAdmin", "SubAdmin"].includes(role)) {
      query.role = role;
    }

    // Status filter
    if (status === "active") query.isActive = true;
    if (status === "inactive") query.isActive = false;

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select("fullName username email role isActive lastLogin createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.2  View User Details
// GET /api/users/:id
// ─────────────────────────────────────────────
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "fullName username email role isActive lastLogin createdAt"
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (user.role === "SuperAdmin") {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.3  Role Management
// PATCH /api/users/:id/role
// body: { role: "SubAdmin" | "Employee" }
// ─────────────────────────────────────────────
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    // SuperAdmin can only promote Employee→SubAdmin or demote SubAdmin→Employee
    const allowedRoles = ["SubAdmin", "Employee"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "SuperAdmin can only assign 'SubAdmin' or 'Employee' roles",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (user.role === "SuperAdmin") {
      return res.status(403).json({ success: false, message: "Cannot change SuperAdmin role" });
    }

    if (user.role === "CompanyAdmin") {
      return res.status(400).json({
        success: false,
        message: "CompanyAdmin role is self-selected; SuperAdmin cannot reassign it",
      });
    }

    const previousRole = user.role;
    user.role = role;
    await user.save();

    await createAuditLog(
      req,
      "ROLE_CHANGED",
      req.user._id,
      req.user.username,
      `Changed ${user.username} role from ${previousRole} to ${role}`
    );

    res.status(200).json({
      success: true,
      message: `Role updated from ${previousRole} to ${role}`,
      data: { id: user._id, username: user.username, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.4  Activate / Deactivate User
// PATCH /api/users/:id/status
// body: { isActive: true | false }
// ─────────────────────────────────────────────
exports.updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ success: false, message: "'isActive' must be a boolean" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (user.role === "SuperAdmin") {
      return res.status(403).json({ success: false, message: "Cannot deactivate SuperAdmin" });
    }

    user.isActive = isActive;
    await user.save();

    const action = isActive ? "ACCOUNT_ACTIVATED" : "ACCOUNT_DEACTIVATED";
    await createAuditLog(
      req,
      action,
      req.user._id,
      req.user.username,
      `${isActive ? "Activated" : "Deactivated"} account of ${user.username}`
    );

    res.status(200).json({
      success: true,
      message: `Account ${isActive ? "activated" : "deactivated"} successfully`,
      data: { id: user._id, username: user.username, isActive: user.isActive },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.5  Delete User
// DELETE /api/users/:id
// body: { confirm: true }
// ─────────────────────────────────────────────
exports.deleteUser = async (req, res) => {
  try {
    const { confirm } = req.body;

    if (!confirm) {
      return res.status(400).json({
        success: false,
        message: "Deletion requires explicit confirmation: { confirm: true }",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (user.role === "SuperAdmin" || !user.isDeletable) {
      return res.status(403).json({ success: false, message: "This account cannot be deleted" });
    }

    await createAuditLog(
      req,
      "USER_DELETED",
      req.user._id,
      req.user.username,
      `Deleted user account: ${user.username} (${user.email})`
    );

    await user.deleteOne();

    res.status(200).json({ success: true, message: "User account permanently deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.7  Announcements
// POST /api/users/announcements
// GET  /api/users/announcements
// ─────────────────────────────────────────────
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, description, image, visibility = "all" } = req.body;

    if (!title || !description) {
      return res.status(400).json({ success: false, message: "Title and description are required" });
    }

    const announcement = await Announcement.create({
      title,
      description,
      image: image || null,
      visibility,
      createdBy: req.user._id,
    });

    await createAuditLog(
      req,
      "ANNOUNCEMENT_POSTED",
      req.user._id,
      req.user.username,
      `Posted announcement: "${title}"`
    );

    res.status(201).json({ success: true, message: "Announcement created", data: announcement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [announcements, total] = await Promise.all([
      Announcement.find()
        .populate("createdBy", "fullName username")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Announcement.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: announcements,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.8  Direct User Communication
// POST /api/users/messages
// GET  /api/users/messages
// ─────────────────────────────────────────────
exports.sendMessage = async (req, res) => {
  try {
    const { recipientIds, text, image } = req.body;

    if (!recipientIds || !Array.isArray(recipientIds) || recipientIds.length === 0) {
      return res.status(400).json({ success: false, message: "At least one recipientId is required" });
    }

    if (!text && !image) {
      return res.status(400).json({ success: false, message: "Message must contain text or an image" });
    }

    // Verify all recipients exist and are not SuperAdmin
    const recipients = await User.find({ _id: { $in: recipientIds } }).select("_id role username");
    if (recipients.length !== recipientIds.length) {
      return res.status(404).json({ success: false, message: "One or more recipients not found" });
    }

    const message = await Message.create({
      senderId: req.user._id,
      recipientIds,
      text: text || null,
      image: image || null,
    });

    await createAuditLog(
      req,
      "MESSAGE_SENT",
      req.user._id,
      req.user.username,
      `Sent message to ${recipients.map((r) => r.username).join(", ")}`
    );

    res.status(201).json({ success: true, message: "Message sent successfully", data: message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [messages, total] = await Promise.all([
      Message.find({ senderId: req.user._id })
        .populate("recipientIds", "fullName username")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Message.countDocuments({ senderId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: messages,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────
// 2.9  Activity Logs
// GET /api/users/activity-logs
// ─────────────────────────────────────────────
exports.getActivityLogs = async (req, res) => {
  try {
    const AuditLog = require("../models/AuditLog");
    const { userId, action, page = 1, limit = 30 } = req.query;

    const query = {};
    if (userId) query.userId = userId;
    if (action) query.action = action;

    const skip = (Number(page) - 1) * Number(limit);

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate("userId", "fullName username")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AuditLog.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: logs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
