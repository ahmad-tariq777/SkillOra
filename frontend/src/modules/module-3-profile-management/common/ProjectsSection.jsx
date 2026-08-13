import { useState } from "react";
import { FaPlus, FaTrash, FaSpinner, FaCode, FaGithub, FaExternalLinkAlt } from "react-icons/fa";
import { addProjectApi, deleteProjectApi } from "../api/profileApi";
import "../styles/ProfileManagement.css"

const emptyForm = { title: "", description: "", githubLink: "", liveLink: "", technologies: "" };

const ProjectsSection = ({ projects, onUpdated }) => {
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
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
      const res = await addProjectApi(form, files);
      onUpdated([...projects, res.data.data]);
      setForm(emptyForm);
      setFiles([]);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add project");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (projId) => {
    setDeletingId(projId);
    setError("");
    try {
      await deleteProjectApi(projId);
      onUpdated(projects.filter((proj) => proj._id !== projId));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}

      <div className="pm-section-header">
        <h3 className="pm-subtitle">Projects</h3>
        <button type="button" className="pm-add-btn" onClick={() => setShowForm((prev) => !prev)}>
          <FaPlus /> Add
        </button>
      </div>

      {showForm && (
        <form className="pm-form" onSubmit={handleAdd}>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Project Title" value={form.title} onChange={handleChange("title")} required />
          </div>
          <textarea
            className="pm-textarea"
            placeholder="Description"
            value={form.description}
            onChange={handleChange("description")}
            rows={3}
          />
          <div className="pm-form-row">
            <input className="pm-input" placeholder="GitHub Link" value={form.githubLink} onChange={handleChange("githubLink")} />
            <input className="pm-input" placeholder="Live Demo Link" value={form.liveLink} onChange={handleChange("liveLink")} />
          </div>
          <div className="pm-form-row">
            <input className="pm-input" placeholder="Technologies (comma separated)" value={form.technologies} onChange={handleChange("technologies")} />
            <input type="file" accept="image/*" multiple className="pm-input" onChange={(e) => setFiles(Array.from(e.target.files))} />
          </div>
          <button type="submit" className="pm-submit-btn" disabled={saving}>
            {saving ? <FaSpinner className="pm-spin" /> : "Save Project"}
          </button>
        </form>
      )}

      <div className="pm-list">
        {projects.length === 0 ? (
          <p className="pm-empty">No projects added</p>
        ) : (
          projects.map((proj) => (
            <div key={proj._id} className="pm-list-item">
              <FaCode className="pm-list-icon" />
              <div className="pm-list-content">
                <span className="pm-list-title">{proj.title}</span>
                {proj.description && <p className="pm-list-desc">{proj.description}</p>}
                {proj.technologies?.length > 0 && (
                  <div className="pm-tag-list">
                    {proj.technologies.map((tech) => (
                      <span key={tech} className="pm-tag">{tech}</span>
                    ))}
                  </div>
                )}
                <div className="pm-list-links">
                  {proj.githubLink && (
                    <a href={proj.githubLink} target="_blank" rel="noreferrer" className="pm-list-link">
                      <FaGithub /> Repository
                    </a>
                  )}
                  {proj.liveLink && (
                    <a href={proj.liveLink} target="_blank" rel="noreferrer" className="pm-list-link">
                      <FaExternalLinkAlt /> Live Demo
                    </a>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="pm-delete-btn"
                disabled={deletingId === proj._id}
                onClick={() => handleDelete(proj._id)}
              >
                {deletingId === proj._id ? <FaSpinner className="pm-spin" /> : <FaTrash />}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProjectsSection;
