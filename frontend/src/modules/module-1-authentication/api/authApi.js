import api from "../../../shared/api/axios";

export const generatePasswordApi = () => api.get("/generate-password");

export const checkUsernameApi = (username) => api.get(`/check-username/${username}`);

export const registerApi = (data) => api.post("/register", data);

export const verifyEmailApi = (data) => api.post("/verify-email", data);

export const resendVerificationPinApi = (data) => api.post("/resend-verification-pin", data);

export const loginApi = (data) => api.post("/login", data);

export const logoutApi = () => api.post("/logout");

export const forgotPasswordApi = (data) => api.post("/forgot-password", data);

export const verifyResetPinApi = (data) => api.post("/verify-reset-pin", data);

export const resetPasswordApi = (data) => api.post("/reset-password", data);

export const getMeApi = () => api.get("/me");
