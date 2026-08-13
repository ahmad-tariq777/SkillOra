import { useEffect, useState } from "react";
import { FaTimes, FaUserCircle, FaSpinner } from "react-icons/fa";
import { getUserByIdApi } from "../api/userApi";
import "../styles/UserManagement.css"
const UserDetailModal = ({ user, onClose }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await getUserByIdApi(user._id);
        setDetails(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load user details");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [user._id]);

  return (
    <div className="um-modal-overlay" onClick={onClose}>
      <div className="um-modal" onClick={(e) => e.stopPropagation()}>
        <div className="um-modal-header">
          <h3 className="um-modal-title">User Details</h3>
          <button className="um-modal-close" onClick={onClose}><FaTimes /></button>
        </div>

        {loading ? (
          <div className="um-loading"><FaSpinner className="um-spin" /> Loading...</div>
        ) : error ? (
          <div className="um-error-banner">{error}</div>
        ) : (
          <div className="um-modal-body">
            <div className="um-detail-avatar">
              <FaUserCircle className="um-detail-avatar-icon" />
            </div>
            <div className="um-detail-grid">
              <div className="um-detail-row">
                <span className="um-detail-label">Full Name</span>
                <span className="um-detail-value">{details.fullName}</span>
              </div>
              <div className="um-detail-row">
                <span className="um-detail-label">Username</span>
                <span className="um-detail-value">@{details.username}</span>
              </div>
              <div className="um-detail-row">
                <span className="um-detail-label">Email</span>
                <span className="um-detail-value">{details.email}</span>
              </div>
              <div className="um-detail-row">
                <span className="um-detail-label">Role</span>
                <span className={`um-badge um-badge-${details.role.toLowerCase()}`}>{details.role}</span>
              </div>
              <div className="um-detail-row">
                <span className="um-detail-label">Status</span>
                <span className={`um-status-dot ${details.isActive ? "um-status-active" : "um-status-inactive"}`}>
                  {details.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="um-detail-row">
                <span className="um-detail-label">Registered</span>
                <span className="um-detail-value">{new Date(details.createdAt).toLocaleString()}</span>
              </div>
              <div className="um-detail-row">
                <span className="um-detail-label">Last Login</span>
                <span className="um-detail-value">
                  {details.lastLogin ? new Date(details.lastLogin).toLocaleString() : "Never"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDetailModal;
