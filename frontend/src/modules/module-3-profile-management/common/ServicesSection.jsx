import { useState } from "react";
import { FaPlus, FaTrash, FaSpinner, FaTools } from "react-icons/fa";
import { addServiceApi, deleteServiceApi } from "../api/profileApi";
import "../styles/ProfileManagement.css"

const emptyForm = { title: "", description: "", pricing: "", technologies: "", contactInfo: "" };

const ServicesSection = ({ services, onUpdated }) => {
  const [form, setForm] = useState(emptyForm);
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
      const res = await addServiceApi(form);
      onUpdated([...services, res.data.data]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add service");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (serviceId) => {
    setDeletingId(serviceId);
    setError("");
    try {
      await deleteServiceApi(serviceId);
      onUpdated(services.filter((svc) => svc._id !== serviceId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete service");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}

      <div className="pm-section-header">
        <h3 className="pm-subtitle">Services</h3>
        <button type="button" className="pm-add-btn" onClick={() => setShowForm((prev) => !prev)}>
          <FaPlus /> Add
        </button>
      </div>

      {showForm && (
        <form className="pm-form" onSubmit={handleAdd}>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Service Title" value={form.title} onChange={handleChange("title")} required />
            <input className="pm-input" placeholder="Pricing (optional)" value={form.pricing} onChange={handleChange("pricing")} />
          </div>
          <textarea
            className="pm-textarea"
            placeholder="Description"
            value={form.description}
            onChange={handleChange("description")}
            rows={3}
          />
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Technologies (comma separated)" value={form.technologies} onChange={handleChange("technologies")} />
            <input className="pm-input" placeholder="Contact Information" value={form.contactInfo} onChange={handleChange("contactInfo")} />
          </div>
          <button type="submit" className="pm-submit-btn" disabled={saving}>
            {saving ? <FaSpinner className="pm-spin" /> : "Save Service"}
          </button>
        </form>
      )}

      <div className="pm-list">
        {services.length === 0 ? (
          <p className="pm-empty">No services added</p>
        ) : (
          services.map((svc) => (
            <div key={svc._id} className="pm-list-item">
              <FaTools className="pm-list-icon" />
              <div className="pm-list-content">
                <span className="pm-list-title">{svc.title}</span>
                {svc.pricing && <span className="pm-list-sub">{svc.pricing}</span>}
                {svc.description && <p className="pm-list-desc">{svc.description}</p>}
                {svc.technologies?.length > 0 && (
                  <div className="pm-tag-list">
                    {svc.technologies.map((tech) => (
                      <span key={tech} className="pm-tag">{tech}</span>
                    ))}
                  </div>
                )}
                {svc.contactInfo && <span className="pm-list-meta">{svc.contactInfo}</span>}
              </div>
              <button
                type="button"
                className="pm-delete-btn"
                disabled={deletingId === svc._id}
                onClick={() => handleDelete(svc._id)}
              >
                {deletingId === svc._id ? <FaSpinner className="pm-spin" /> : <FaTrash />}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ServicesSection;
