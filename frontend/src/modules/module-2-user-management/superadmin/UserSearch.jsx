import { useState, useEffect, useCallback } from "react";
import { FaSearch, FaFilter, FaEye, FaTrash, FaUserShield, FaUserTie, FaToggleOn, FaToggleOff, FaSpinner } from "react-icons/fa";
import { searchUsersApi, deleteUserApi, updateUserRoleApi, updateUserStatusApi } from "../api/userApi";
import UserDetailModal from "./UserDetailModal";
import "../styles/UserManagement.css"
const ROLES = ["", "Employee", "CompanyAdmin", "SubAdmin"];
const STATUSES = ["", "active", "inactive"];

const UserSearch = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await searchUsersApi({ search, role, status, page, limit: 10 });
      setUsers(res.data.data);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [search, role, status, page]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleRoleChange = async (user, newRole) => {
    setActionLoading(`role-${user._id}`);
    setError("");
    try {
      await updateUserRoleApi(user._id, newRole);
      showSuccess(`Role updated to ${newRole}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role");
    } finally {
      setActionLoading(null);
    }
  };

  const handleStatusToggle = async (user) => {
    setActionLoading(`status-${user._id}`);
    setError("");
    try {
      await updateUserStatusApi(user._id, !user.isActive);
      showSuccess(`Account ${!user.isActive ? "activated" : "deactivated"}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    setActionLoading(`delete-${id}`);
    setError("");
    try {
      await deleteUserApi(id);
      showSuccess("User deleted successfully");
      setDeleteConfirmId(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="um-section">
      {error && <div className="um-error-banner">{error}</div>}
      {successMsg && <div className="um-success-banner">{successMsg}</div>}

      <div className="um-search-bar">
        <div className="um-search-input-wrap">
          <FaSearch className="um-search-icon" />
          <input
            className="um-search-input"
            type="text"
            placeholder="Search by name, username, or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <div className="um-filters">
          <FaFilter className="um-filter-icon" />
          <select className="um-select" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
            <option value="">All Roles</option>
            {ROLES.filter(Boolean).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <select className="um-select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            {STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
      </div>

      <div className="um-results-info">
        <span>{total} user{total !== 1 ? "s" : ""} found</span>
      </div>

      {loading ? (
        <div className="um-loading"><FaSpinner className="um-spin" /> Loading users...</div>
      ) : (
        <div className="um-table-wrap">
          <table className="um-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan="5" className="um-empty">No users found</td></tr>
              ) : users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="um-user-cell">
                      <span className="um-user-name">{user.fullName}</span>
                      <span className="um-user-sub">@{user.username} · {user.email}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`um-badge um-badge-${user.role.toLowerCase()}`}>{user.role}</span>
                  </td>
                  <td>
                    <span className={`um-status-dot ${user.isActive ? "um-status-active" : "um-status-inactive"}`}>
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="um-action-btns">
                      <button className="um-action-btn um-action-view" title="View Details" onClick={() => setSelectedUser(user)}>
                        <FaEye />
                      </button>

                      {user.role === "Employee" && (
                        <button
                          className="um-action-btn um-action-promote"
                          title="Promote to SubAdmin"
                          disabled={actionLoading === `role-${user._id}`}
                          onClick={() => handleRoleChange(user, "SubAdmin")}
                        >
                          {actionLoading === `role-${user._id}` ? <FaSpinner className="um-spin" /> : <FaUserShield />}
                        </button>
                      )}
                      {user.role === "SubAdmin" && (
                        <button
                          className="um-action-btn um-action-demote"
                          title="Demote to Employee"
                          disabled={actionLoading === `role-${user._id}`}
                          onClick={() => handleRoleChange(user, "Employee")}
                        >
                          {actionLoading === `role-${user._id}` ? <FaSpinner className="um-spin" /> : <FaUserTie />}
                        </button>
                      )}

                      <button
                        className={`um-action-btn ${user.isActive ? "um-action-deactivate" : "um-action-activate"}`}
                        title={user.isActive ? "Deactivate" : "Activate"}
                        disabled={actionLoading === `status-${user._id}`}
                        onClick={() => handleStatusToggle(user)}
                      >
                        {actionLoading === `status-${user._id}` ? <FaSpinner className="um-spin" /> : user.isActive ? <FaToggleOn /> : <FaToggleOff />}
                      </button>

                      {deleteConfirmId === user._id ? (
                        <div className="um-delete-confirm">
                          <span>Delete?</span>
                          <button
                            className="um-action-btn um-action-confirm-yes"
                            disabled={actionLoading === `delete-${user._id}`}
                            onClick={() => handleDelete(user._id)}
                          >
                            {actionLoading === `delete-${user._id}` ? <FaSpinner className="um-spin" /> : "Yes"}
                          </button>
                          <button className="um-action-btn um-action-confirm-no" onClick={() => setDeleteConfirmId(null)}>No</button>
                        </div>
                      ) : (
                        <button className="um-action-btn um-action-delete" title="Delete User" onClick={() => setDeleteConfirmId(user._id)}>
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </td>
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

      {selectedUser && <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
    </div>
  );
};

export default UserSearch;
