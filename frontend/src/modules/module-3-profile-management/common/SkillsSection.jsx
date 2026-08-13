import { useState } from "react";
import { FaPlus, FaTimes, FaSpinner } from "react-icons/fa";
import { updateSkillsApi } from "../api/profileApi";
import "../styles/ProfileManagement.css"

const SkillsSection = ({ skills, onUpdated }) => {
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const saveSkills = async (updatedSkills) => {
    setError("");
    setSaving(true);
    try {
      const res = await updateSkillsApi(updatedSkills);
      onUpdated(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update skills");
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || skills.includes(trimmed)) return;
    setInput("");
    saveSkills([...skills, trimmed]);
  };

  const handleRemove = (skill) => {
    saveSkills(skills.filter((s) => s !== skill));
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}

      <div className="pm-section-header">
        <h3 className="pm-subtitle">Skills</h3>
      </div>

      <form className="pm-inline-form" onSubmit={handleAdd}>
        <input
          type="text"
          className="pm-input"
          placeholder="e.g. React, Node.js, UI/UX"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="pm-submit-btn" disabled={saving}>
          {saving ? <FaSpinner className="pm-spin" /> : <><FaPlus /> Add</>}
        </button>
      </form>

      <div className="pm-tag-list">
        {skills.length === 0 ? (
          <p className="pm-empty">No skills added</p>
        ) : (
          skills.map((skill) => (
            <span key={skill} className="pm-tag">
              {skill}
              <button type="button" className="pm-tag-remove-btn" onClick={() => handleRemove(skill)}>
                <FaTimes />
              </button>
            </span>
          ))
        )}
      </div>
    </div>
  );
};

export default SkillsSection;
