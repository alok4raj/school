import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Auth API ---
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// --- Schools API ---
export const schoolsAPI = {
  getAll: (params) => api.get('/schools', { params }),
  getById: (id) => api.get(`/schools/${id}`),
  search: (params) => api.get('/schools/search', { params }),
  nearby: (params) => api.get('/schools/nearby', { params }),
  getStates: () => api.get('/schools/states'),
  getDistricts: (state) => api.get('/schools/districts', { params: { state } }),
  getBlocks: (state, district) => api.get('/schools/blocks', { params: { state, district } }),
  getAnalytics: () => api.get('/schools/analytics'),
  create: (data) => api.post('/schools', data),
  update: (id, data) => api.put(`/schools/${id}`, data),
};

// --- Students API ---
export const studentsAPI = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
};

// --- Teachers API ---
export const teachersAPI = {
  getAll: (params) => api.get('/teachers', { params }),
  getById: (id) => api.get(`/teachers/${id}`),
  create: (data) => api.post('/teachers', data),
  update: (id, data) => api.put(`/teachers/${id}`, data),
  delete: (id) => api.delete(`/teachers/${id}`),
};

// --- AI API ---
export const aiAPI = {
  chat: (schoolData, question) => api.post('/ai/chat', { schoolData, question }),
  summary: (schoolData) => api.post('/ai/summary', { schoolData }),
  search: (query) => api.post('/ai/search', { query }),
  translate: (text, targetLanguage) => api.post('/ai/translate', { text, targetLanguage })
};

export default api;
