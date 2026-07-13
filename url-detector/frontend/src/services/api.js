import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

// Attach the JWT (if present) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ud_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const scanUrl = (url) => api.post('/urls/scan', { url });

export const getHistory = (params) => api.get('/urls/history', { params });

export const getStats = () => api.get('/urls/stats');

export const deleteScan = (id) => api.delete(`/urls/${id}`);

export const exportCsvUrl = () => `${API_URL}/urls/export/csv`;

export const login = (email, password) => api.post('/auth/login', { email, password });

export const register = (name, email, password) => api.post('/auth/register', { name, email, password });

export const getMe = () => api.get('/auth/me');

export const getAdminOverview = () => api.get('/admin/overview');

export const listUsers = () => api.get('/admin/users');

export default api;
