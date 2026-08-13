const User = require("../../Shared_Core/models/User");

const seedSuperAdmin = async () => {
  try {
    const existing = await User.findOne({ role: "SuperAdmin" });
    if (existing) return;

    await User.create({
      fullName: "Super Admin",
      username: process.env.SUPERADMIN_USERNAME,
      email: process.env.SUPERADMIN_EMAIL,
      password: process.env.SUPERADMIN_PASSWORD,
      role: "SuperAdmin",
      isVerified: true,
      isDeletable: false,
    });

    console.log("SuperAdmin account created successfully.");
  } catch (err) {
    console.error("SuperAdmin seeder error:", err.message);
  }
};

module.exports = seedSuperAdmin;
