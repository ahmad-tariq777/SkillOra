import { useState } from "react";
import { FaUsers, FaBullhorn, FaEnvelope, FaHistory } from "react-icons/fa";
import UserSearch from "./UserSearch";
import Announcements from "./Announcements";
import Messages from "./Messages";
import ActivityLogs from "./ActivityLogs";
import "../styles/UserManagement.css"
const tabs = [
  { id: "users", label: "Users", icon: FaUsers },
  { id: "announcements", label: "Announcements", icon: FaBullhorn },
  { id: "messages", label: "Messages", icon: FaEnvelope },
  { id: "logs", label: "Activity Logs", icon: FaHistory },
];

const UserManagement = () => {
  const [activeTab, setActiveTab] = useState("users");

  return (
    <div className="um-container">
      <div className="um-header">
        <h2 className="um-title">User Management</h2>
        <p className="um-subtitle">Manage users, announcements, messages, and activity logs</p>
      </div>

      <div className="um-tabs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`um-tab-btn ${activeTab === id ? "um-tab-btn-active" : ""}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon className="um-tab-icon" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="um-tab-content">
        {activeTab === "users" && <UserSearch />}
        {activeTab === "announcements" && <Announcements />}
        {activeTab === "messages" && <Messages />}
        {activeTab === "logs" && <ActivityLogs />}
      </div>
    </div>
  );
};

export default UserManagement;
