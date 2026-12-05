import axios from 'axios';

// Base API URL: use explicit VITE_API_URL if set, Vite proxy in dev, or backend default
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:3030/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 90000, // 90 seconds for large AI copy synthesis
});

// Attach Authorization Bearer token to all outgoing requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('copycraft_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------- AUTH APIS ----------------
export const registerApi = async ({ name, email, password }) => {
  const response = await api.post('/auth/register', { name, email, password });
  return response.data;
};

export const loginApi = async ({ email, password }) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const getProfileApi = async () => {
  const response = await api.get('/auth/profile');
  return response.data;
};

export const upgradePlanApi = async (plan) => {
  const response = await api.post('/auth/upgrade', { plan });
  return response.data;
};

// ---------------- CONTENT APIS ----------------
export const generateAIApi = async ({ topic, contentType, tone, length }) => {
  const response = await api.post('/content/generate', {
    topic,
    contentType,
    tone,
    length,
  });
  return response.data;
};

export const saveContent = async (data) => {
  const response = await api.post('/content', data);
  return response.data;
};

export const getAllContent = async () => {
  const response = await api.get('/content');
  return response.data;
};

export const getContentById = async (id) => {
  const response = await api.get(`/content/${id}`);
  return response.data;
};

export const updateContentApi = async (id, data) => {
  const response = await api.put(`/content/${id}`, data);
  return response.data;
};

export const deleteContentApi = async (id) => {
  const response = await api.delete(`/content/${id}`);
  return response.data;
};

// ---------------- ADMIN APIS ----------------
export const getAdminStatsApi = async () => {
  const response = await api.get('/admin/stats');
  return response.data;
};

export const getAllUsersApi = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const updateUserRoleApi = async (id, data) => {
  const response = await api.put(`/admin/users/${id}`, data);
  return response.data;
};

export const deleteUserApi = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

// ---------------- SYSTEM HEALTH ----------------
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
