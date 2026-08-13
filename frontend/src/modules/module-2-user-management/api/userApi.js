import axios from "axios";

const userApi = axios.create({
  baseURL: import.meta.env.VITE_USER_API_BASE_URL || "http://localhost:5000/api/users",
});

userApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

userApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

export const searchUsersApi = (params) => userApi.get("/", { params });
export const getUserByIdApi = (id) => userApi.get(`/${id}`);
export const updateUserRoleApi = (id, role) => userApi.patch(`/${id}/role`, { role });
export const updateUserStatusApi = (id, isActive) => userApi.patch(`/${id}/status`, { isActive });
export const deleteUserApi = (id) => userApi.delete(`/${id}`, { data: { confirm: true } });
export const createAnnouncementApi = (data) => userApi.post("/announcements", data);
export const getAnnouncementsApi = (params) => userApi.get("/announcements", { params });
export const sendMessageApi = (data) => userApi.post("/messages", data);
export const getMessagesApi = (params) => userApi.get("/messages", { params });
export const getActivityLogsApi = (params) => userApi.get("/activity-logs", { params });
