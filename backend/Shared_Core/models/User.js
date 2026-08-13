const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ── Sub-schemas ──────────────────────────────────────────────────────────────

const educationSchema = new mongoose.Schema(
  {
    school: { type: String, trim: true },
    college: { type: String, trim: true },
    university: { type: String, trim: true },
    degree: { type: String, trim: true },
    fieldOfStudy: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
  },
  { _id: true }
);

const workExperienceSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    position: { type: String, required: true, trim: true },
    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Other"],
    },
    startDate: { type: Date },
    endDate: { type: Date },
    currentlyWorking: { type: Boolean, default: false },
    description: { type: String, trim: true },
  },
  { _id: true }
);

const certificateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    issuingOrganization: { type: String, required: true, trim: true },
    issueDate: { type: Date },
    fileUrl: { type: String }, // path or URL to uploaded image/PDF
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    githubLink: { type: String, trim: true },
    liveLink: { type: String, trim: true },
    images: [{ type: String }], // array of file paths/URLs
    technologies: [{ type: String, trim: true }],
  },
  { _id: true }
);

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    pricing: { type: String, trim: true },
    technologies: [{ type: String, trim: true }],
    contactInfo: { type: String, trim: true },
  },
  { _id: true }
);

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    logo: { type: String },
    description: { type: String, trim: true },
    website: { type: String, trim: true },
    address: { type: String, trim: true },
  },
  { _id: false }
);

// ── Main User Schema ──────────────────────────────────────────────────────────

const userSchema = new mongoose.Schema(
  {
    // ── Auth fields ────────────────────────────────────────────────────────
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    role: {
      type: String,
      enum: ["SuperAdmin", "SubAdmin", "CompanyAdmin", "Employee"],
      default: "Employee",
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isDeletable: { type: Boolean, default: true },

    verificationPin: { type: String, select: false },
    verificationPinExpiry: { type: Date, select: false },
    verificationPinAttempts: { type: Number, default: 0 },

    passwordResetPin: { type: String, select: false },
    passwordResetPinExpiry: { type: Date, select: false },
    passwordResetPinAttempts: { type: Number, default: 0 },

    lastLogin: { type: Date },

    // ── Module 3 – Profile fields ──────────────────────────────────────────
    profileImage: { type: String, default: null },
    coverImage: { type: String, default: null },
    bio: { type: String, trim: true, maxlength: 500 },

    // Email change: pending until verified
    pendingEmail: { type: String, trim: true, lowercase: true, select: false },
    emailChangePin: { type: String, select: false },
    emailChangePinExpiry: { type: Date, select: false },

    education: [educationSchema],
    workExperience: [workExperienceSchema],
    skills: [{ type: String, trim: true }],
    certificates: [certificateSchema],
    projects: [projectSchema],
    services: [serviceSchema],

    // Populated only when role === "CompanyAdmin"
    company: { type: companySchema, default: null },
  },
  { timestamps: true }
);

// ── Hooks & Methods ───────────────────────────────────────────────────────────

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
