import { FaCrown } from "react-icons/fa";
import Navbar from "../../../../shared/components/Navbar";
import { useAuth } from "../../../../shared/context/AuthContext";
import UserManagement from "../../../../modules/module-2-user-management/superadmin/UserManagement";
import "../../styles/Dashboard.css"

const SuperAdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-welcome-card">
          <FaCrown className="dashboard-welcome-icon" />
          <h1 className="dashboard-welcome-title">SuperAdmin Dashboard</h1>
          <p className="dashboard-welcome-text">Welcome back, {user?.fullName}</p>
        </div>
        <UserManagement />
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
