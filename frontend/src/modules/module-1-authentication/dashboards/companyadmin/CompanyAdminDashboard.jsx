import { FaBuilding } from "react-icons/fa";
import Navbar from "../../../../shared/components/Navbar";
import { useAuth } from "../../../../shared/context/AuthContext";
import "../../styles/Dashboard.css"
const CompanyAdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-welcome-card">
          <FaBuilding className="dashboard-welcome-icon" />
          <h1 className="dashboard-welcome-title">Company Dashboard</h1>
          <p className="dashboard-welcome-text">Welcome back, {user?.fullName}</p>
        </div>
      </div>
    </div>
  );
};

export default CompanyAdminDashboard;
