import { useState, useEffect, useCallback } from "react";
import { FaEnvelope, FaPlus, FaTimes, FaSpinner, FaSearch, FaImage } from "react-icons/fa";
import { sendMessageApi, getMessagesApi, searchUsersApi } from "../api/userApi";
import "../styles/UserManagement.css"
const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMessagesApi({ page, limit: 10 });
      setMessages(res.data.data);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  useEffect(() => {
    if (!userSearch.trim()) { setUserResults([]); return; }
    const timer = setTimeout(async () => {
      setSearchingUsers(true);
      try {
        const res = await searchUsersApi({ search: userSearch, limit: 5 });
        setUserResults(res.data.data);
      } catch {
        setUserResults([]);
      } finally {
        setSearchingUsers(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearch]);

  const addRecipient = (user) => {
    if (!selectedRecipients.find((r) => r._id === user._id)) {
      setSelectedRecipients((prev) => [...prev, user]);
    }
    setUserSearch("");
    setUserResults([]);
  };

  const removeRecipient = (id) => {
    setSelectedRecipients((prev) => prev.filter((r) => r._id !== id));
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedRecipients.length === 0) {
      setError("Please select at least one recipient");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await sendMessageApi({
        recipientIds: selectedRecipients.map((r) => r._id),
        text: text || undefined,
        image: image || undefined,
      });
      showSuccess("Message sent successfully");
      setText("");
      setImage("");
      setSelectedRecipients([]);
      setShowForm(false);
      fetchMessages();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="um-section">
      {error && <div className="um-error-banner">{error}</div>}
      {successMsg && <div className="um-success-banner">{successMsg}</div>}

      <div className="um-section-actions">
        <span className="um-results-info">{total} message{total !== 1 ? "s" : ""} sent</span>
        <button className="um-primary-btn" onClick={() => setShowForm((p) => !p)}>
          {showForm ? <><FaTimes /> Cancel</> : <><FaPlus /> New Message</>}
        </button>
      </div>

      {showForm && (
        <div className="um-form-card">
          <h4 className="um-form-title"><FaEnvelope /> Send Message</h4>
          <form onSubmit={handleSubmit} className="um-form">
            <div className="um-form-group">
              <label className="um-form-label">Recipients *</label>
              <div className="um-recipient-tags">
                {selectedRecipients.map((r) => (
                  <span key={r._id} className="um-recipient-tag">
                    {r.fullName}
                    <button type="button" onClick={() => removeRecipient(r._id)}><FaTimes /></button>
                  </span>
                ))}
              </div>
              <div className="um-search-input-wrap">
                <FaSearch className="um-search-icon" />
                <input
                  className="um-search-input"
                  type="text"
                  placeholder="Search users to add..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
                {searchingUsers && <FaSpinner className="um-spin um-search-spinner" />}
              </div>
              {userResults.length > 0 && (
                <div className="um-user-dropdown">
                  {userResults.map((u) => (
                    <div key={u._id} className="um-user-dropdown-item" onClick={() => addRecipient(u)}>
                      <span className="um-user-name">{u.fullName}</span>
                      <span className="um-user-sub">@{u.username}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="um-form-group">
              <label className="um-form-label">Message Text</label>
              <textarea
                className="um-form-textarea"
                placeholder="Write your message..."
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </div>

            <div className="um-form-group">
              <label className="um-form-label"><FaImage /> Image URL (optional)</label>
              <input
                className="um-form-input"
                type="text"
                placeholder="https://example.com/image.jpg"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>

            <button type="submit" className="um-primary-btn" disabled={submitting}>
              {submitting ? <><FaSpinner className="um-spin" /> Sending...</> : "Send Message"}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="um-loading"><FaSpinner className="um-spin" /> Loading...</div>
      ) : (
        <div className="um-card-list">
          {messages.length === 0 ? (
            <div className="um-empty-state">
              <FaEnvelope className="um-empty-icon" />
              <p>No messages sent yet</p>
            </div>
          ) : messages.map((msg) => (
            <div key={msg._id} className="um-message-card">
              <div className="um-message-header">
                <span className="um-message-to">
                  To: {msg.recipientIds?.map((r) => r.fullName || r.username).join(", ")}
                </span>
                <span className="um-announcement-date">{new Date(msg.createdAt).toLocaleString()}</span>
              </div>
              {msg.text && <p className="um-message-text">{msg.text}</p>}
              {msg.image && <img className="um-announcement-img" src={msg.image} alt="attachment" />}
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

export default Messages;
