import { useState } from "react";
import { FaPlus, FaTrash, FaSpinner, FaBriefcase } from "react-icons/fa";
import { addExperienceApi, deleteExperienceApi } from "../api/profileApi";
import "../styles/ProfileManagement.css"

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Other"];

const emptyForm = {
  companyName: "",
  position: "",
  employmentType: "Full-time",
  startDate: "",
  endDate: "",
  currentlyWorking: false,
  description: "",
};

const ExperienceSection = ({ experience, onUpdated }) => {
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => {
    const value = field === "currentlyWorking" ? e.target.checked : e.target.value;
    setForm({ ...form, [field]: value });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await addExperienceApi(form);
      onUpdated([...experience, res.data.data]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add experience");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (expId) => {
    setDeletingId(expId);
    setError("");
    try {
      await deleteExperienceApi(expId);
      onUpdated(experience.filter((exp) => exp._id !== expId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete experience");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}

      <div className="pm-section-header">
        <h3 className="pm-subtitle">Work Experience</h3>
        <button type="button" className="pm-add-btn" onClick={() => setShowForm((prev) => !prev)}>
          <FaPlus /> Add
        </button>
      </div>

      {showForm && (
        <form className="pm-form" onSubmit={handleAdd}>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Company Name" value={form.companyName} onChange={handleChange("companyName")} required />
            <input className="pm-input" placeholder="Position" value={form.position} onChange={handleChange("position")} required />
          </div>
          <div className="pm-form-row">
            <select className="pm-select" value={form.employmentType} onChange={handleChange("employmentType")}>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <label className="pm-checkbox-label">
              <input type="checkbox" checked={form.currentlyWorking} onChange={handleChange("currentlyWorking")} />
              Currently Working
            </label>
          </div>
          <div className="pm-form-row">
            <input type="date" className="pm-input" value={form.startDate} onChange={handleChange("startDate")} />
            {!form.currentlyWorking && (
              <input type="date" className="pm-input" value={form.endDate} onChange={handleChange("endDate")} />
            )}
          </div>
          <textarea
            className="pm-textarea"
            placeholder="Description"
            value={form.description}
            onChange={handleChange("description")}
            rows={3}
          />
          <button type="submit" className="pm-submit-btn" disabled={saving}>
            {saving ? <FaSpinner className="pm-spin" /> : "Save Experience"}
          </button>
        </form>
      )}

      <div className="pm-list">
        {experience.length === 0 ? (
          <p className="pm-empty">No work experience added</p>
        ) : (
          experience.map((exp) => (
            <div key={exp._id} className="pm-list-item">
              <FaBriefcase className="pm-list-icon" />
              <div className="pm-list-content">
                <span className="pm-list-title">{exp.position}</span>
                <span className="pm-list-sub">
                  {exp.companyName} · {exp.employmentType}
                </span>
                <span className="pm-list-meta">
                  {exp.startDate ? new Date(exp.startDate).getFullYear() : ""}
                  {" - "}
                  {exp.currentlyWorking ? "Present" : exp.endDate ? new Date(exp.endDate).getFullYear() : ""}
                </span>
                {exp.description && <p className="pm-list-desc">{exp.description}</p>}
              </div>
              <button
                type="button"
                className="pm-delete-btn"
                disabled={deletingId === exp._id}
                onClick={() => handleDelete(exp._id)}
              >
                {deletingId === exp._id ? <FaSpinner className="pm-spin" /> : <FaTrash />}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ExperienceSection;
