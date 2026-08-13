import { useState } from "react";
import { FaPlus, FaTrash, FaSpinner, FaCertificate } from "react-icons/fa";
import { addCertificateApi, deleteCertificateApi } from "../api/profileApi";
import "../styles/ProfileManagement.css"

const emptyForm = { title: "", issuingOrganization: "", issueDate: "" };

const CertificatesSection = ({ certificates, onUpdated }) => {
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await addCertificateApi(form, file);
      onUpdated([...certificates, res.data.data]);
      setForm(emptyForm);
      setFile(null);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add certificate");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (certId) => {
    setDeletingId(certId);
    setError("");
    try {
      await deleteCertificateApi(certId);
      onUpdated(certificates.filter((cert) => cert._id !== certId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete certificate");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}

      <div className="pm-section-header">
        <h3 className="pm-subtitle">Certificates</h3>
        <button type="button" className="pm-add-btn" onClick={() => setShowForm((prev) => !prev)}>
          <FaPlus /> Add
        </button>
      </div>

      {showForm && (
        <form className="pm-form" onSubmit={handleAdd}>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Certificate Title" value={form.title} onChange={handleChange("title")} required />
            <input className="pm-input" placeholder="Issuing Organization" value={form.issuingOrganization} onChange={handleChange("issuingOrganization")} required />
          </div>
          <div className="pm-form-row">
            <input type="date" className="pm-input" value={form.issueDate} onChange={handleChange("issueDate")} />
            <input type="file" accept="image/*,.pdf" className="pm-input" onChange={(e) => setFile(e.target.files[0])} />
          </div>
          <button type="submit" className="pm-submit-btn" disabled={saving}>
            {saving ? <FaSpinner className="pm-spin" /> : "Save Certificate"}
          </button>
        </form>
      )}

      <div className="pm-list">
        {certificates.length === 0 ? (
          <p className="pm-empty">No certificates added</p>
        ) : (
          certificates.map((cert) => (
            <div key={cert._id} className="pm-list-item">
              <FaCertificate className="pm-list-icon" />
              <div className="pm-list-content">
                <span className="pm-list-title">{cert.title}</span>
                <span className="pm-list-sub">{cert.issuingOrganization}</span>
                <span className="pm-list-meta">
                  {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString() : ""}
                </span>
                {cert.fileUrl && (
                  <a href={cert.fileUrl} target="_blank" rel="noreferrer" className="pm-list-link">
                    View File
                  </a>
                )}
              </div>
              <button
                type="button"
                className="pm-delete-btn"
                disabled={deletingId === cert._id}
                onClick={() => handleDelete(cert._id)}
              >
                {deletingId === cert._id ? <FaSpinner className="pm-spin" /> : <FaTrash />}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CertificatesSection;
