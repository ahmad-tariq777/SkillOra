import { useState } from "react";
import { FaPlus, FaTrash, FaSpinner, FaGraduationCap } from "react-icons/fa";
import { addEducationApi, deleteEducationApi } from "../api/profileApi";
import "../styles/ProfileManagement.css"

const emptyForm = {
  school: "",
  college: "",
  university: "",
  degree: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: "",
};

const EducationSection = ({ education, onUpdated }) => {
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
      const res = await addEducationApi(form);
      onUpdated([...education, res.data.data]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add education");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (eduId) => {
    setDeletingId(eduId);
    setError("");
    try {
      await deleteEducationApi(eduId);
      onUpdated(education.filter((edu) => edu._id !== eduId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete education");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}

      <div className="pm-section-header">
        <h3 className="pm-subtitle">Education</h3>
        <button type="button" className="pm-add-btn" onClick={() => setShowForm((prev) => !prev)}>
          <FaPlus /> Add
        </button>
      </div>

      {showForm && (
        <form className="pm-form" onSubmit={handleAdd}>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="School" value={form.school} onChange={handleChange("school")} />
            <input className="pm-input" placeholder="College" value={form.college} onChange={handleChange("college")} />
          </div>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="University" value={form.university} onChange={handleChange("university")} />
            <input className="pm-input" placeholder="Degree" value={form.degree} onChange={handleChange("degree")} />
          </div>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Field of Study" value={form.fieldOfStudy} onChange={handleChange("fieldOfStudy")} />
          </div>
          <div className="pm-form-row">
            <input type="date" className="pm-input" value={form.startDate} onChange={handleChange("startDate")} />
            <input type="date" className="pm-input" value={form.endDate} onChange={handleChange("endDate")} />
          </div>
          <button type="submit" className="pm-submit-btn" disabled={saving}>
            {saving ? <FaSpinner className="pm-spin" /> : "Save Education"}
          </button>
        </form>
      )}

      <div className="pm-list">
        {education.length === 0 ? (
          <p className="pm-empty">No education records added</p>
        ) : (
          education.map((edu) => (
            <div key={edu._id} className="pm-list-item">
              <FaGraduationCap className="pm-list-icon" />
              <div className="pm-list-content">
                <span className="pm-list-title">
                  {edu.degree} {edu.fieldOfStudy && `in ${edu.fieldOfStudy}`}
                </span>
                <span className="pm-list-sub">
                  {edu.university || edu.college || edu.school}
                </span>
                <span className="pm-list-meta">
                  {edu.startDate ? new Date(edu.startDate).getFullYear() : ""}
                  {edu.endDate ? ` - ${new Date(edu.endDate).getFullYear()}` : ""}
                </span>
              </div>
              <button
                type="button"
                className="pm-delete-btn"
                disabled={deletingId === edu._id}
                onClick={() => handleDelete(edu._id)}
              >
                {deletingId === edu._id ? <FaSpinner className="pm-spin" /> : <FaTrash />}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default EducationSection;
