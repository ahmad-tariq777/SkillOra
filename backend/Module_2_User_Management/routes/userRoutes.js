const express = require("express");
const router = express.Router();
const {
  searchUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  createAnnouncement,
  getAnnouncements,
  sendMessage,
  getMessages,
  getActivityLogs,
} = require("../controllers/userController");
const { protect, authorize } = require("../../Module_1_Authentication/middleware/auth");

// All routes require authentication + SuperAdmin role
router.use(protect, authorize("SuperAdmin"));

// 2.1 Search Users
router.get("/", searchUsers);

// 2.2 View User Details
router.get("/:id", getUserById);

// 2.3 Role Management
router.patch("/:id/role", updateUserRole);

// 2.4 Activate / Deactivate
router.patch("/:id/status", updateUserStatus);

// 2.5 Delete User
router.delete("/:id", deleteUser);

// 2.7 Announcements
router.post("/announcements", createAnnouncement);
router.get("/announcements", getAnnouncements);

// 2.8 Direct Messages
router.post("/messages", sendMessage);
router.get("/messages", getMessages);

// 2.9 Activity Logs
router.get("/activity-logs", getActivityLogs);

module.exports = router;
