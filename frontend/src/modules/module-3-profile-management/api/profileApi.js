import axios from "axios";

const profileApi = axios.create({
  baseURL: import.meta.env.VITE_PROFILE_API_BASE_URL || "http://localhost:5000/api/profile",
});

profileApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

profileApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

export const getMyProfileApi = () => profileApi.get("/me");
export const updateBasicProfileApi = (data) => profileApi.patch("/basic", data);
export const requestEmailChangeApi = (data) => profileApi.post("/request-email-change", data);
export const confirmEmailChangeApi = (data) => profileApi.post("/confirm-email-change", data);

export const uploadProfileImageApi = (file) => {
  const formData = new FormData();
  formData.append("profileImage", file);
  return profileApi.post("/profile-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const uploadCoverImageApi = (file) => {
  const formData = new FormData();
  formData.append("coverImage", file);
  return profileApi.post("/cover-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const addEducationApi = (data) => profileApi.post("/education", data);
export const updateEducationApi = (eduId, data) => profileApi.patch(`/education/${eduId}`, data);
export const deleteEducationApi = (eduId) => profileApi.delete(`/education/${eduId}`);

export const addExperienceApi = (data) => profileApi.post("/experience", data);
export const updateExperienceApi = (expId, data) => profileApi.patch(`/experience/${expId}`, data);
export const deleteExperienceApi = (expId) => profileApi.delete(`/experience/${expId}`);

export const updateSkillsApi = (skills) => profileApi.post("/skills", { skills });

export const addCertificateApi = (data, file) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => formData.append(key, value ?? ""));
  if (file) formData.append("certificateFile", file);
  return profileApi.post("/certificates", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const deleteCertificateApi = (certId) => profileApi.delete(`/certificates/${certId}`);

export const addProjectApi = (data, files) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => formData.append(key, value ?? ""));
  (files || []).forEach((file) => formData.append("projectImages", file));
  return profileApi.post("/projects", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const updateProjectApi = (projId, data, files) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => formData.append(key, value ?? ""));
  (files || []).forEach((file) => formData.append("projectImages", file));
  return profileApi.patch(`/projects/${projId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const deleteProjectApi = (projId) => profileApi.delete(`/projects/${projId}`);

export const addServiceApi = (data) => profileApi.post("/services", data);
export const updateServiceApi = (serviceId, data) => profileApi.patch(`/services/${serviceId}`, data);
export const deleteServiceApi = (serviceId) => profileApi.delete(`/services/${serviceId}`);

export const upgradeToCompanyAdminApi = (data, logoFile) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => formData.append(key, value ?? ""));
  if (logoFile) formData.append("companyLogo", logoFile);
  return profileApi.post("/upgrade-to-company-admin", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
