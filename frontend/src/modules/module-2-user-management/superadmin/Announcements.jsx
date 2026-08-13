import { useState, useEffect, useCallback } from "react";
import { FaBullhorn, FaPlus, FaTimes, FaSpinner, FaImage } from "react-icons/fa";
import { createAnnouncementApi, getAnnouncementsApi } from "../api/userApi";
import "../styles/UserManagement.css"
const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", image: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAnnouncementsApi({ page, limit: 10 });
      setAnnouncements(res.data.data);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load announcements");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createAnnouncementApi(formData);
      showSuccess("Announcement posted successfully");
      setFormData({ title: "", description: "", image: "" });
      setShowForm(false);
      setPage(1);
      fetchAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create announcement");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="um-section">
      {error && <div className="um-error-banner">{error}</div>}
      {successMsg && <div className="um-success-banner">{successMsg}</div>}

      <div className="um-section-actions">
        <span className="um-results-info">{total} announcement{total !== 1 ? "s" : ""}</span>
        <button className="um-primary-btn" onClick={() => setShowForm((p) => !p)}>
          {showForm ? <><FaTimes /> Cancel</> : <><FaPlus /> New Announcement</>}
        </button>
      </div>

      {showForm && (
        <div className="um-form-card">
          <h4 className="um-form-title"><FaBullhorn /> Post Announcement</h4>
          <form onSubmit={handleSubmit} className="um-form">
            <div className="um-form-group">
              <label className="um-form-label">Title *</label>
              <input
                className="um-form-input"
                type="text"
                placeholder="Announcement title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="um-form-group">
              <label className="um-form-label">Description *</label>
              <textarea
                className="um-form-textarea"
                placeholder="Write the announcement details..."
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>
            <div className="um-form-group">
              <label className="um-form-label"><FaImage /> Image URL (optional)</label>
              <input
                className="um-form-input"
                type="text"
                placeholder="https://example.com/image.jpg"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              />
            </div>
            <div className="um-form-group">
              <label className="um-form-label">Visibility</label>
              <input className="um-form-input" type="text" value="All Users" disabled />
            </div>
            <button type="submit" className="um-primary-btn" disabled={submitting}>
              {submitting ? <><FaSpinner className="um-spin" /> Posting...</> : "Post Announcement"}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="um-loading"><FaSpinner className="um-spin" /> Loading...</div>
      ) : (
        <div className="um-card-list">
          {announcements.length === 0 ? (
            <div className="um-empty-state">
              <FaBullhorn className="um-empty-icon" />
              <p>No announcements yet</p>
            </div>
          ) : announcements.map((a) => (
            <div key={a._id} className="um-announcement-card">
              <div className="um-announcement-header">
                <h4 className="um-announcement-title">{a.title}</h4>
                <span className="um-announcement-date">{new Date(a.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="um-announcement-desc">{a.description}</p>
              {a.image && <img className="um-announcement-img" src={a.image} alt="announcement" />}
              <div className="um-announcement-footer">
                <span className="um-announcement-by">By {a.createdBy?.fullName || "SuperAdmin"}</span>
                <span className="um-badge um-badge-all">All Users</span>
              </div>
            </div>
          ))}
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

export default Announcements;
