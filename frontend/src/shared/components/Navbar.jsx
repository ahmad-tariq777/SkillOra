import { useState } from "react";
import { FaUserCircle, FaSignOutAlt, FaBars, FaTimes, FaShieldAlt, FaIdCard } from "react-icons/fa";
import cn from "classnames";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Navbar.css"
const MODULE_LABELS = {
  SuperAdmin: "Module 1, 2 & 3 - Auth, User & Profile Management",
  SubAdmin: "Module 1 & 3 - Authentication & Profile Management",
  CompanyAdmin: "Module 1 & 3 - Authentication & Profile Management",
  Employee: "Module 1 & 3 - Authentication & Profile Management",
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <FaShieldAlt className="navbar-brand-icon" />
        <span className="navbar-brand-text">{MODULE_LABELS[user?.role] || "Authentication"}</span>
      </div>

      <button className="navbar-toggle" onClick={() => setMenuOpen((prev) => !prev)}>
        {menuOpen ? <FaTimes /> : <FaBars />}
      </button>

      <div className={cn("navbar-menu", { "navbar-menu-open": menuOpen })}>
        <div className="navbar-user">
          <FaUserCircle className="navbar-user-icon" />
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user?.fullName}</span>
            <span className="navbar-user-role">{user?.role}</span>
          </div>
        </div>
        <button className="navbar-profile-btn" onClick={() => navigate("/profile")}>
          <FaIdCard />
          <span>My Profile</span>
        </button>
        <button className="navbar-logout-btn" onClick={handleLogout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
