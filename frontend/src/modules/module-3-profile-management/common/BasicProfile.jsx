import { useState, useRef } from "react";
import { FaCamera, FaSpinner, FaEnvelope, FaCheckCircle } from "react-icons/fa";
import {
  updateBasicProfileApi,
  uploadProfileImageApi,
  uploadCoverImageApi,
  requestEmailChangeApi,
  confirmEmailChangeApi,
} from "../api/profileApi";
import "../styles/ProfileManagement.css"
const BasicProfile = ({ profile, onUpdated }) => {
  const [fullName, setFullName] = useState(profile.fullName || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [newEmail, setNewEmail] = useState("");
  const [emailPin, setEmailPin] = useState("");
  const [emailStage, setEmailStage] = useState("idle");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState("");

  const [profileImgLoading, setProfileImgLoading] = useState(false);
  const [coverImgLoading, setCoverImgLoading] = useState(false);

  const profileInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleSaveBasic = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await updateBasicProfileApi({ fullName, bio });
      onUpdated(res.data.data);
      showSuccess("Profile updated");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleProfileImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProfileImgLoading(true);
    setError("");
    try {
      const res = await uploadProfileImageApi(file);
      onUpdated({ ...profile, profileImage: res.data.data.profileImage });
      showSuccess("Profile image updated");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload profile image");
    } finally {
      setProfileImgLoading(false);
    }
  };

  const handleCoverImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverImgLoading(true);
    setError("");
    try {
      const res = await uploadCoverImageApi(file);
      onUpdated({ ...profile, coverImage: res.data.data.coverImage });
      showSuccess("Cover image updated");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload cover image");
    } finally {
      setCoverImgLoading(false);
    }
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    setEmailError("");
    setEmailLoading(true);
    try {
      await requestEmailChangeApi({ newEmail });
      setEmailStage("verify");
    } catch (err) {
      setEmailError(err.response?.data?.message || "Failed to request email change");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleConfirmEmailChange = async (e) => {
    e.preventDefault();
    setEmailError("");
    setEmailLoading(true);
    try {
      await confirmEmailChangeApi({ pin: emailPin });
      onUpdated({ ...profile, email: newEmail });
      setEmailStage("idle");
      setNewEmail("");
      setEmailPin("");
      showSuccess("Email updated successfully");
    } catch (err) {
      setEmailError(err.response?.data?.message || "Failed to confirm email change");
    } finally {
      setEmailLoading(false);
    }
  };

  return (
    <div className="pm-section">
      {error && <div className="pm-error-banner">{error}</div>}
      {successMsg && <div className="pm-success-banner">{successMsg}</div>}

      <div className="pm-cover-wrap">
        {profile.coverImage ? (
          <img src={profile.coverImage} alt="cover" className="pm-cover-img" />
        ) : (
          <div className="pm-cover-placeholder" />
        )}
        <button
          type="button"
          className="pm-cover-edit-btn"
          onClick={() => coverInputRef.current?.click()}
          disabled={coverImgLoading}
        >
          {coverImgLoading ? <FaSpinner className="pm-spin" /> : <FaCamera />}
          <span>Change Cover</span>
        </button>
        <input
          type="file"
          accept="image/*"
          ref={coverInputRef}
          className="pm-hidden-input"
          onChange={handleCoverImageChange}
        />

        <div className="pm-avatar-wrap">
          {profile.profileImage ? (
            <img src={profile.profileImage} alt="avatar" className="pm-avatar-img" />
          ) : (
            <div className="pm-avatar-placeholder">{profile.fullName?.charAt(0)}</div>
          )}
          <button
            type="button"
            className="pm-avatar-edit-btn"
            onClick={() => profileInputRef.current?.click()}
            disabled={profileImgLoading}
          >
            {profileImgLoading ? <FaSpinner className="pm-spin" /> : <FaCamera />}
          </button>
          <input
            type="file"
            accept="image/*"
            ref={profileInputRef}
            className="pm-hidden-input"
            onChange={handleProfileImageChange}
          />
        </div>
      </div>

      <form className="pm-form" onSubmit={handleSaveBasic}>
        <div className="pm-input-group">
          <label className="pm-label">Full Name</label>
          <input
            type="text"
            className="pm-input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="pm-input-group">
          <label className="pm-label">Bio</label>
          <textarea
            className="pm-textarea"
            value={bio}
            maxLength={500}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
          />
          <span className="pm-char-count">{bio.length}/500</span>
        </div>

        <button type="submit" className="pm-submit-btn" disabled={saving}>
          {saving ? <FaSpinner className="pm-spin" /> : "Save Changes"}
        </button>
      </form>

      <div className="pm-divider" />

      <div className="pm-email-section">
        <h3 className="pm-subtitle">Email Address</h3>
        <p className="pm-current-email">
          <FaEnvelope /> {profile.email}
        </p>

        {emailError && <div className="pm-error-banner">{emailError}</div>}

        {emailStage === "idle" && (
          <form className="pm-inline-form" onSubmit={handleRequestEmailChange}>
            <input
              type="email"
              className="pm-input"
              placeholder="New email address"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
            />
            <button type="submit" className="pm-submit-btn" disabled={emailLoading}>
              {emailLoading ? <FaSpinner className="pm-spin" /> : "Request Change"}
            </button>
          </form>
        )}

        {emailStage === "verify" && (
          <form className="pm-inline-form" onSubmit={handleConfirmEmailChange}>
            <input
              type="text"
              className="pm-input"
              placeholder="Enter PIN sent to new email"
              value={emailPin}
              onChange={(e) => setEmailPin(e.target.value)}
              required
            />
            <button type="submit" className="pm-submit-btn" disabled={emailLoading}>
              {emailLoading ? <FaSpinner className="pm-spin" /> : <><FaCheckCircle /> Confirm</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BasicProfile;
