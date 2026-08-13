import { FaIdBadge } from "react-icons/fa";
import Navbar from "../../../../shared/components/Navbar";
import { useAuth } from "../../../../shared/context/AuthContext";
import "../../styles/Dashboard.css"

const EmployeeDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-page">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-welcome-card">
          <FaIdBadge className="dashboard-welcome-icon" />
          <h1 className="dashboard-welcome-title">Employee Dashboard</h1>
          <p className="dashboard-welcome-text">Welcome back, {user?.fullName}</p>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
