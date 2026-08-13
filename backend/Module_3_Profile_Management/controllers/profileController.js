const User = require("../../Shared_Core/models/User");
const { logAudit } = require("../../Module_2_User_Management/utils/audit");
const { sendEmail } = require("../../Module_1_Authentication/utils/email");
const crypto = require("crypto");
const fs = require("fs");

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Delete a local file safely (no crash if missing) */
const deleteFile = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try { fs.unlinkSync(filePath); } catch (_) {}
  }
};

/** Generate a 6-digit numeric PIN */
const generatePin = () => Math.floor(100000 + Math.random() * 900000).toString();

// ── 3.1  Basic Profile ────────────────────────────────────────────────────────

/**
 * GET /api/profile/me
 * View own profile (all roles)
 */
exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * PATCH /api/profile/basic
 * Edit fullName and bio (all roles)
 */
exports.updateBasicProfile = async (req, res) => {
  try {
    const { fullName, bio } = req.body;

    const update = {};
    if (fullName !== undefined) update.fullName = fullName.trim();
    if (bio !== undefined) update.bio = bio.trim();

    const user = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
      runValidators: true,
    });

    await logAudit(req.user._id, "profile_basic_update", req.ip);
    res.json({ success: true, message: "Profile updated", data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/profile/request-email-change
 * Initiate email change: send verification PIN to the new email
 */
exports.requestEmailChange = async (req, res) => {
  try {
    const { newEmail } = req.body;
    if (!newEmail) return res.status(400).json({ success: false, message: "newEmail is required" });

    const exists = await User.findOne({ email: newEmail.toLowerCase() });
    if (exists) return res.status(400).json({ success: false, message: "Email already in use" });

    const pin = generatePin();
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 min

    await User.findByIdAndUpdate(req.user._id, {
      pendingEmail: newEmail.toLowerCase(),
      emailChangePin: pin,
      emailChangePinExpiry: expiry,
    });

    await sendEmail({
      to: newEmail,
      subject: "Verify your new email address",
      text: `Your email change verification PIN is: ${pin}\nThis PIN expires in 15 minutes.`,
    });

    res.json({ success: true, message: "Verification PIN sent to new email" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/profile/confirm-email-change
 * Confirm email change with PIN
 */
exports.confirmEmailChange = async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin) return res.status(400).json({ success: false, message: "PIN is required" });

    const user = await User.findById(req.user._id).select(
      "+pendingEmail +emailChangePin +emailChangePinExpiry"
    );

    if (!user.pendingEmail)
      return res.status(400).json({ success: false, message: "No pending email change" });
    if (user.emailChangePinExpiry < new Date())
      return res.status(400).json({ success: false, message: "PIN has expired" });
    if (user.emailChangePin !== pin)
      return res.status(400).json({ success: false, message: "Invalid PIN" });

    user.email = user.pendingEmail;
    user.pendingEmail = undefined;
    user.emailChangePin = undefined;
    user.emailChangePinExpiry = undefined;
    await user.save();

    await logAudit(req.user._id, "email_changed", req.ip);
    res.json({ success: true, message: "Email updated successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/profile/profile-image
 * Upload profile image
 */
exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });

    const user = await User.findById(req.user._id);
    deleteFile(user.profileImage); // remove old file

    user.profileImage = req.file.path;
    await user.save();

    await logAudit(req.user._id, "profile_image_updated", req.ip);
    res.json({ success: true, message: "Profile image updated", data: { profileImage: req.file.path } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/profile/cover-image
 * Upload cover image
 */
exports.uploadCoverImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });

    const user = await User.findById(req.user._id);
    deleteFile(user.coverImage);

    user.coverImage = req.file.path;
    await user.save();

    await logAudit(req.user._id, "cover_image_updated", req.ip);
    res.json({ success: true, message: "Cover image updated", data: { coverImage: req.file.path } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.2  Education ────────────────────────────────────────────────────────────

/** POST /api/profile/education */
exports.addEducation = async (req, res) => {
  try {
    const { school, college, university, degree, fieldOfStudy, startDate, endDate } = req.body;

    const user = await User.findById(req.user._id);
    user.education.push({ school, college, university, degree, fieldOfStudy, startDate, endDate });
    await user.save();

    const added = user.education[user.education.length - 1];
    await logAudit(req.user._id, "education_added", req.ip);
    res.status(201).json({ success: true, message: "Education added", data: added });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** PATCH /api/profile/education/:eduId */
exports.updateEducation = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const edu = user.education.id(req.params.eduId);
    if (!edu) return res.status(404).json({ success: false, message: "Education record not found" });

    Object.assign(edu, req.body);
    await user.save();

    res.json({ success: true, message: "Education updated", data: edu });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** DELETE /api/profile/education/:eduId */
exports.deleteEducation = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const edu = user.education.id(req.params.eduId);
    if (!edu) return res.status(404).json({ success: false, message: "Education record not found" });

    edu.deleteOne();
    await user.save();

    res.json({ success: true, message: "Education deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.3  Work Experience ──────────────────────────────────────────────────────

/** POST /api/profile/experience */
exports.addExperience = async (req, res) => {
  try {
    const { companyName, position, employmentType, startDate, endDate, currentlyWorking, description } = req.body;

    const user = await User.findById(req.user._id);
    user.workExperience.push({ companyName, position, employmentType, startDate, endDate, currentlyWorking, description });
    await user.save();

    const added = user.workExperience[user.workExperience.length - 1];
    await logAudit(req.user._id, "experience_added", req.ip);
    res.status(201).json({ success: true, message: "Work experience added", data: added });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** PATCH /api/profile/experience/:expId */
exports.updateExperience = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const exp = user.workExperience.id(req.params.expId);
    if (!exp) return res.status(404).json({ success: false, message: "Experience record not found" });

    Object.assign(exp, req.body);
    await user.save();

    res.json({ success: true, message: "Experience updated", data: exp });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** DELETE /api/profile/experience/:expId */
exports.deleteExperience = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const exp = user.workExperience.id(req.params.expId);
    if (!exp) return res.status(404).json({ success: false, message: "Experience record not found" });

    exp.deleteOne();
    await user.save();

    res.json({ success: true, message: "Experience deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.4  Skills ───────────────────────────────────────────────────────────────

/** POST /api/profile/skills  — body: { skills: ["React", "Node"] } */
exports.updateSkills = async (req, res) => {
  try {
    const { skills } = req.body;
    if (!Array.isArray(skills))
      return res.status(400).json({ success: false, message: "skills must be an array" });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { skills },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: "Skills updated", data: user.skills });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.5  Certificates ─────────────────────────────────────────────────────────

/** POST /api/profile/certificates  (multipart: certificateFile) */
exports.addCertificate = async (req, res) => {
  try {
    const { title, issuingOrganization, issueDate } = req.body;
    if (!title || !issuingOrganization)
      return res.status(400).json({ success: false, message: "title and issuingOrganization are required" });

    const user = await User.findById(req.user._id);
    user.certificates.push({
      title,
      issuingOrganization,
      issueDate,
      fileUrl: req.file ? req.file.path : null,
    });
    await user.save();

    const added = user.certificates[user.certificates.length - 1];
    await logAudit(req.user._id, "certificate_added", req.ip);
    res.status(201).json({ success: true, message: "Certificate added", data: added });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** DELETE /api/profile/certificates/:certId */
exports.deleteCertificate = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const cert = user.certificates.id(req.params.certId);
    if (!cert) return res.status(404).json({ success: false, message: "Certificate not found" });

    deleteFile(cert.fileUrl);
    cert.deleteOne();
    await user.save();

    res.json({ success: true, message: "Certificate deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.6  Projects ─────────────────────────────────────────────────────────────

/** POST /api/profile/projects  (multipart: projectImages[]) */
exports.addProject = async (req, res) => {
  try {
    const { title, description, githubLink, liveLink, technologies } = req.body;
    if (!title) return res.status(400).json({ success: false, message: "title is required" });

    const images = req.files ? req.files.map((f) => f.path) : [];
    const techArray = technologies
      ? (Array.isArray(technologies) ? technologies : technologies.split(",").map((t) => t.trim()))
      : [];

    const user = await User.findById(req.user._id);
    user.projects.push({ title, description, githubLink, liveLink, images, technologies: techArray });
    await user.save();

    const added = user.projects[user.projects.length - 1];
    await logAudit(req.user._id, "project_added", req.ip);
    res.status(201).json({ success: true, message: "Project added", data: added });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** PATCH /api/profile/projects/:projId */
exports.updateProject = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const proj = user.projects.id(req.params.projId);
    if (!proj) return res.status(404).json({ success: false, message: "Project not found" });

    const { title, description, githubLink, liveLink, technologies } = req.body;
    if (title !== undefined) proj.title = title;
    if (description !== undefined) proj.description = description;
    if (githubLink !== undefined) proj.githubLink = githubLink;
    if (liveLink !== undefined) proj.liveLink = liveLink;
    if (technologies !== undefined) {
      proj.technologies = Array.isArray(technologies)
        ? technologies
        : technologies.split(",").map((t) => t.trim());
    }
    if (req.files && req.files.length > 0) {
      proj.images.push(...req.files.map((f) => f.path));
    }

    await user.save();
    res.json({ success: true, message: "Project updated", data: proj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** DELETE /api/profile/projects/:projId */
exports.deleteProject = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const proj = user.projects.id(req.params.projId);
    if (!proj) return res.status(404).json({ success: false, message: "Project not found" });

    proj.images.forEach((img) => deleteFile(img));
    proj.deleteOne();
    await user.save();

    res.json({ success: true, message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.7  Services ─────────────────────────────────────────────────────────────

/** POST /api/profile/services */
exports.addService = async (req, res) => {
  try {
    const { title, description, pricing, technologies, contactInfo } = req.body;
    if (!title) return res.status(400).json({ success: false, message: "title is required" });

    const techArray = technologies
      ? (Array.isArray(technologies) ? technologies : technologies.split(",").map((t) => t.trim()))
      : [];

    const user = await User.findById(req.user._id);
    user.services.push({ title, description, pricing, technologies: techArray, contactInfo });
    await user.save();

    const added = user.services[user.services.length - 1];
    res.status(201).json({ success: true, message: "Service added", data: added });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** PATCH /api/profile/services/:serviceId */
exports.updateService = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const svc = user.services.id(req.params.serviceId);
    if (!svc) return res.status(404).json({ success: false, message: "Service not found" });

    Object.assign(svc, req.body);
    await user.save();

    res.json({ success: true, message: "Service updated", data: svc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

/** DELETE /api/profile/services/:serviceId */
exports.deleteService = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const svc = user.services.id(req.params.serviceId);
    if (!svc) return res.status(404).json({ success: false, message: "Service not found" });

    svc.deleteOne();
    await user.save();

    res.json({ success: true, message: "Service deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── 3.8  CompanyAdmin Upgrade ─────────────────────────────────────────────────

/**
 * POST /api/profile/upgrade-to-company-admin
 * Only Employees can call this.
 */
exports.upgradeToCompanyAdmin = async (req, res) => {
  try {
    const { name, description, website, address } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Company name is required" });

    if (req.user.role !== "Employee") {
      return res.status(403).json({
        success: false,
        message: "Only Employees can upgrade to CompanyAdmin",
      });
    }

    const update = {
      role: "CompanyAdmin",
      company: {
        name,
        description: description || "",
        website: website || "",
        address: address || "",
        logo: req.file ? req.file.path : null,
      },
    };

    const user = await User.findByIdAndUpdate(req.user._id, update, {
      new: true,
      runValidators: true,
    });

    await logAudit(req.user._id, "upgraded_to_company_admin", req.ip);
    res.json({ success: true, message: "Upgraded to CompanyAdmin", data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
