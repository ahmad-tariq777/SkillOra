import { useState, useEffect } from "react";
import {
  FaUser,
  FaGraduationCap,
  FaBriefcase,
  FaTools,
  FaCertificate,
  FaCode,
  FaHandshake,
  FaBuilding,
} from "react-icons/fa";
import Navbar from "../../../shared/components/Navbar";
import Loader from "../../../shared/components/Loader";
import BasicProfile from "./BasicProfile";
import EducationSection from "./EducationSection";
import ExperienceSection from "./ExperienceSection";
import SkillsSection from "./SkillsSection";
import CertificatesSection from "./CertificatesSection";
import ProjectsSection from "./ProjectsSection";
import ServicesSection from "./ServicesSection";
import UpgradeToCompanyAdmin from "../employee/UpgradeToCompanyAdmin";
import { getMyProfileApi } from "../api/profileApi";
import { useAuth } from "../../../shared/context/AuthContext";
import "../styles/ProfileManagement.css"

const MyProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("basic");

  const fetchProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getMyProfileApi();
      setProfile(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const tabs = [
    { id: "basic", label: "Basic Profile", icon: FaUser },
    { id: "education", label: "Education", icon: FaGraduationCap },
    { id: "experience", label: "Experience", icon: FaBriefcase },
    { id: "skills", label: "Skills", icon: FaTools },
    { id: "certificates", label: "Certificates", icon: FaCertificate },
    { id: "projects", label: "Projects", icon: FaCode },
    { id: "services", label: "Services", icon: FaHandshake },
    ...(user?.role === "Employee" ? [{ id: "upgrade", label: "Upgrade", icon: FaBuilding }] : []),
  ];

  if (loading) {
    return (
      <div className="dashboard-page">
        <Navbar />
        <Loader />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <Navbar />
      <div className="pm-container">
        <div className="pm-header">
          <h2 className="pm-title">My Profile</h2>
          <p className="pm-subtitle-text">Manage your profile information</p>
        </div>

        {error && <div className="pm-error-banner">{error}</div>}

        {profile && (
          <>
            <div className="pm-tabs">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  className={`pm-tab-btn ${activeTab === id ? "pm-tab-btn-active" : ""}`}
                  onClick={() => setActiveTab(id)}
                >
                  <Icon className="pm-tab-icon" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="pm-tab-content">
              {activeTab === "basic" && <BasicProfile profile={profile} onUpdated={setProfile} />}
              {activeTab === "education" && (
                <EducationSection
                  education={profile.education || []}
                  onUpdated={(education) => setProfile({ ...profile, education })}
                />
              )}
              {activeTab === "experience" && (
                <ExperienceSection
                  experience={profile.workExperience || []}
                  onUpdated={(workExperience) => setProfile({ ...profile, workExperience })}
                />
              )}
              {activeTab === "skills" && (
                <SkillsSection
                  skills={profile.skills || []}
                  onUpdated={(skills) => setProfile({ ...profile, skills })}
                />
              )}
              {activeTab === "certificates" && (
                <CertificatesSection
                  certificates={profile.certificates || []}
                  onUpdated={(certificates) => setProfile({ ...profile, certificates })}
                />
              )}
              {activeTab === "projects" && (
                <ProjectsSection
                  projects={profile.projects || []}
                  onUpdated={(projects) => setProfile({ ...profile, projects })}
                />
              )}
              {activeTab === "services" && (
                <ServicesSection
                  services={profile.services || []}
                  onUpdated={(services) => setProfile({ ...profile, services })}
                />
              )}
              {activeTab === "upgrade" && <UpgradeToCompanyAdmin />}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
