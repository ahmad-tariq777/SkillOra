import { FaShieldAlt } from "react-icons/fa";
import "../styles/AuthLayout.css"
const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="auth-layout">
      <div className="auth-layout-card">
        <div className="auth-layout-header">
          <FaShieldAlt className="auth-layout-icon" />
          <h1 className="auth-layout-title">{title}</h1>
          {subtitle && <p className="auth-layout-subtitle">{subtitle}</p>}
        </div>
        <div className="auth-layout-body">{children}</div>
      </div>
    </div>
  );
};

export default AuthLayout;
