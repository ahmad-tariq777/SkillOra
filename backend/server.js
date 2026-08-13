require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");
const connectDB = require("./Shared_Core/config/db");
const authRoutes = require("./Module_1_Authentication/routes/authRoutes");
const userRoutes = require("./Module_2_User_Management/routes/userRoutes");
const profileRoutes = require("./Module_3_Profile_Management/routes/profileRoutes");
const errorHandler = require("./Shared_Core/middleware/errorHandler");
const seedSuperAdmin = require("./Module_1_Authentication/utils//seeder");

const app = express();

connectDB().then(() => seedSuperAdmin());

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false }));

// Serve uploaded files as static assets
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);       // Module 2 – User Management
app.use("/api/profile", profileRoutes);  // Module 3 – Profile Management

app.get("/", (req, res) => {
  res.json({ success: true, message: "Auth API is running" });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
