import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('accessToken');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem('refreshToken');
      if (refresh) {
        try {
          const { data } = await axios.post(
            `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
            { refreshToken: refresh }
          );
          localStorage.setItem('accessToken', data.data.accessToken);
          original.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ────────────────────────────────────────────────────────
export const authAPI = {
  register: d => api.post('/auth/register', d),
  login: d => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
  changePassword: d => api.patch('/auth/change-password', d),
};

// ── Projects ─────────────────────────────────────────────────────
export const projectsAPI = {
  getAll: () => api.get('/projects'),
  getOne: id => api.get(`/projects/${id}`),
  create: d => api.post('/projects', d),
  update: (id, d) => api.patch(`/projects/${id}`, d),
  delete: id => api.delete(`/projects/${id}`),
  getStats: id => api.get(`/projects/${id}/stats`),
  addMember: (id, d) => api.post(`/projects/${id}/members`, d),
  removeMember: (id, uid) => api.delete(`/projects/${id}/members/${uid}`),
};

// ── Tasks ─────────────────────────────────────────────────────────
export const tasksAPI = {
  getAll: params => api.get('/tasks', { params }),
  getOne: id => api.get(`/tasks/${id}`),
  create: d => api.post('/tasks', d),
  update: (id, d) => api.patch(`/tasks/${id}`, d),
  delete: id => api.delete(`/tasks/${id}`),
  addComment: (id, d) => api.post(`/tasks/${id}/comments`, d),
  getDashboard: () => api.get('/tasks/dashboard'),
};

// ── Team ──────────────────────────────────────────────────────────
export const teamAPI = {
  getAll: () => api.get('/team'),
  changeRole: (id, role) => api.patch(`/team/${id}/role`, { role }),
  deactivate: id => api.delete(`/team/${id}`),
};
