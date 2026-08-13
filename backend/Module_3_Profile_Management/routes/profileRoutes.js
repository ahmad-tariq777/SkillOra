const express = require("express");
const router = express.Router();
const { protect } = require("../../Module_1_Authentication/middleware/auth");
const {
  handleUpload,
  uploadProfileImage,
  uploadCoverImage,
  uploadCertificate,
  uploadProjectImages,
  uploadCompanyLogo,
} = require("../../Shared_Core/middleware/upload");
const {
  getMyProfile,
  updateBasicProfile,
  requestEmailChange,
  confirmEmailChange,
  uploadProfileImage: uploadProfileImageCtrl,
  uploadCoverImage: uploadCoverImageCtrl,
  addEducation,
  updateEducation,
  deleteEducation,
  addExperience,
  updateExperience,
  deleteExperience,
  updateSkills,
  addCertificate,
  deleteCertificate,
  addProject,
  updateProject,
  deleteProject,
  addService,
  updateService,
  deleteService,
  upgradeToCompanyAdmin,
} = require("../controllers/profileController");

// All profile routes require authentication
router.use(protect);

// ── 3.1  Basic Profile ────────────────────────────────────────────────────────
router.get("/me", getMyProfile);
router.patch("/basic", updateBasicProfile);
router.post("/request-email-change", requestEmailChange);
router.post("/confirm-email-change", confirmEmailChange);
router.post("/profile-image", handleUpload(uploadProfileImage), uploadProfileImageCtrl);
router.post("/cover-image", handleUpload(uploadCoverImage), uploadCoverImageCtrl);

// ── 3.2  Education ────────────────────────────────────────────────────────────
router.post("/education", addEducation);
router.patch("/education/:eduId", updateEducation);
router.delete("/education/:eduId", deleteEducation);

// ── 3.3  Work Experience ──────────────────────────────────────────────────────
router.post("/experience", addExperience);
router.patch("/experience/:expId", updateExperience);
router.delete("/experience/:expId", deleteExperience);

// ── 3.4  Skills ───────────────────────────────────────────────────────────────
router.post("/skills", updateSkills);

// ── 3.5  Certificates ─────────────────────────────────────────────────────────
router.post("/certificates", handleUpload(uploadCertificate), addCertificate);
router.delete("/certificates/:certId", deleteCertificate);

// ── 3.6  Projects ─────────────────────────────────────────────────────────────
router.post("/projects", handleUpload(uploadProjectImages), addProject);
router.patch("/projects/:projId", handleUpload(uploadProjectImages), updateProject);
router.delete("/projects/:projId", deleteProject);

// ── 3.7  Services ─────────────────────────────────────────────────────────────
router.post("/services", addService);
router.patch("/services/:serviceId", updateService);
router.delete("/services/:serviceId", deleteService);

// ── 3.8  CompanyAdmin Upgrade ─────────────────────────────────────────────────
router.post("/upgrade-to-company-admin", handleUpload(uploadCompanyLogo), upgradeToCompanyAdmin);

module.exports = router;
