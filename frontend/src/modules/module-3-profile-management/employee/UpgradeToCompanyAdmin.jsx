import { useState } from "react";
import { FaSpinner, FaBuilding } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { upgradeToCompanyAdminApi } from "../api/profileApi";
import { useAuth } from "../../../shared/context/AuthContext";
import "../styles/UpgradeToCompanyAdmin.css"
const UpgradeToCompanyAdmin = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", description: "", website: "", address: "" });
  const [logo, setLogo] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await upgradeToCompanyAdminApi(form, logo);
      const token = localStorage.getItem("token");
      login(res.data.data, token);
      navigate("/company/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upgrade to CompanyAdmin");
    } finally {
      setSaving(false);
    }
  };

  if (user?.role !== "Employee") {
    return (
      <div className="pm-section">
        <p className="pm-empty">Only Employees can upgrade to CompanyAdmin</p>
      </div>
    );
  }

  return (
    <div className="pm-section">
      <div className="pm-section-header">
        <h3 className="pm-subtitle">
          <FaBuilding /> Upgrade to CompanyAdmin
        </h3>
      </div>

      {error && <div className="pm-error-banner">{error}</div>}

      <form className="pm-form" onSubmit={handleSubmit}>
        <div className="pm-input-group">
          <label className="pm-label">Company Name</label>
          <input className="pm-input" value={form.name} onChange={handleChange("name")} required />
        </div>
        <div className="pm-input-group">
          <label className="pm-label">Company Description</label>
          <textarea className="pm-textarea" value={form.description} onChange={handleChange("description")} rows={3} />
        </div>
        <div className="pm-form-row">
          <input className="pm-input" placeholder="Website (optional)" value={form.website} onChange={handleChange("website")} />
          <input className="pm-input" placeholder="Address (optional)" value={form.address} onChange={handleChange("address")} />
        </div>
        <div className="pm-input-group">
          <label className="pm-label">Company Logo (optional)</label>
          <input type="file" accept="image/*" className="pm-input" onChange={(e) => setLogo(e.target.files[0])} />
        </div>
        <button type="submit" className="pm-submit-btn" disabled={saving}>
          {saving ? <FaSpinner className="pm-spin" /> : "Upgrade to CompanyAdmin"}
        </button>
      </form>
    </div>
  );
};

export default UpgradeToCompanyAdmin;
