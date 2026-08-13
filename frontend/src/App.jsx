import { Routes, Route, Navigate } from "react-router-dom";
import Register from "./modules/module-1-authentication/common/Register";
import VerifyEmail from "./modules/module-1-authentication/common/VerifyEmail";
import Login from "./modules/module-1-authentication/common/Login";
import ForgotPassword from "./modules/module-1-authentication/common/ForgotPassword";
import VerifyResetPin from "./modules/module-1-authentication/common/VerifyResetPin";
import ResetPassword from "./modules/module-1-authentication/common/ResetPassword";
import SuperAdminDashboard from "./modules/module-1-authentication/dashboards/superadmin/SuperAdminDashboard";
import SubAdminDashboard from "./modules/module-1-authentication/dashboards/subadmin/SubAdminDashboard";
import CompanyAdminDashboard from "./modules/module-1-authentication/dashboards/companyadmin/CompanyAdminDashboard";
import EmployeeDashboard from "./modules/module-1-authentication/dashboards/employee/EmployeeDashboard";
import MyProfile from "./modules/module-3-profile-management/common/MyProfile";
import ProtectedRoute from "./shared/components/ProtectedRoute";
import { useAuth } from "./shared/context/AuthContext";
import "./App.css"
const RoleRedirect = () => {
  const { user } = useAuth();
  const dashboardMap = {
    SuperAdmin: "/superadmin/dashboard",
    SubAdmin: "/admin/dashboard",
    CompanyAdmin: "/company/dashboard",
    Employee: "/employee/dashboard",
  };
  return <Navigate to={dashboardMap[user?.role] || "/login"} replace />;
};

const App = () => {
  return (
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-reset-pin" element={<VerifyResetPin />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route
        path="/superadmin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["SuperAdmin"]}>
            <SuperAdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["SubAdmin"]}>
            <SubAdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/dashboard"
        element={
          <ProtectedRoute allowedRoles={["CompanyAdmin"]}>
            <CompanyAdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Employee"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MyProfile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <RoleRedirect />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
