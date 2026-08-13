import { useState, useEffect, useCallback } from "react";
import { FaHistory, FaSpinner, FaFilter } from "react-icons/fa";
import { getActivityLogsApi } from "../api/userApi";
import "../styles/UserManagement.css"
const ACTIONS = [
  "", "REGISTER", "LOGIN", "LOGOUT", "LOGIN_FAILED", "EMAIL_VERIFIED",
  "PIN_RESENT", "PASSWORD_RESET_REQUESTED", "PASSWORD_RESET_SUCCESS",
  "PIN_ATTEMPT_FAILED", "ACCOUNT_LOCKED", "ROLE_CHANGED",
  "ACCOUNT_ACTIVATED", "ACCOUNT_DEACTIVATED", "USER_DELETED",
  "ANNOUNCEMENT_POSTED", "MESSAGE_SENT",
];

const ACTION_COLORS = {
  LOGIN: "um-badge-employee",
  LOGOUT: "um-badge-employee",
  REGISTER: "um-badge-subadmin",
  ROLE_CHANGED: "um-badge-subadmin",
  ACCOUNT_ACTIVATED: "um-badge-all",
  ACCOUNT_DEACTIVATED: "um-badge-inactive",
  USER_DELETED: "um-badge-inactive",
  LOGIN_FAILED: "um-badge-inactive",
  ACCOUNT_LOCKED: "um-badge-inactive",
  ANNOUNCEMENT_POSTED: "um-badge-companyadmin",
  MESSAGE_SENT: "um-badge-companyadmin",
};

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState("");
  const [error, setError] = useState("");

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getActivityLogsApi({ action: action || undefined, page, limit: 20 });
      setLogs(res.data.data);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load activity logs");
    } finally {
      setLoading(false);
    }
  }, [action, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  return (
    <div className="um-section">
      {error && <div className="um-error-banner">{error}</div>}

      <div className="um-search-bar">
        <div className="um-filters">
          <FaFilter className="um-filter-icon" />
          <select className="um-select" value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
            <option value="">All Actions</option>
            {ACTIONS.filter(Boolean).map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <span className="um-results-info">{total} log{total !== 1 ? "s" : ""}</span>
      </div>

      {loading ? (
        <div className="um-loading"><FaSpinner className="um-spin" /> Loading logs...</div>
      ) : (
        <div className="um-table-wrap">
          <table className="um-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Details</th>
                <th>IP</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan="5" className="um-empty">No logs found</td></tr>
              ) : logs.map((log) => (
                <tr key={log._id}>
                  <td>
                    <div className="um-user-cell">
                      <span className="um-user-name">{log.userId?.fullName || "—"}</span>
                      <span className="um-user-sub">@{log.username}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`um-badge ${ACTION_COLORS[log.action] || "um-badge-employee"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="um-log-details">{log.details || "—"}</td>
                  <td className="um-log-ip">{log.ipAddress || "—"}</td>
                  <td className="um-log-time">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="um-pagination">
          <button className="um-page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
          <span className="um-page-info">Page {page} of {pages}</span>
          <button className="um-page-btn" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;
