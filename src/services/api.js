import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;
// dev:  http://localhost:3001/api
// prod: https://tyutorkpi.sies.uz/skaner/api

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = import.meta.env.BASE_URL + 'login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  adminLogin: (data) => api.post('/auth/admin/login', data),
  ownerLogin: (data) => api.post('/auth/owner/login', data),
  ownerPasswordLogin: (data) => api.post('/auth/owner/login', data),
  ownerPinLogin: (data) => api.post('/auth/owner/pin-login', data),
  verifyPin: (data) => api.post('/auth/owner/verify-pin', data),
  setupPin: (data) => api.post('/auth/owner/setup-pin', data),
  activateKey: (data) => api.post('/auth/owner/activate-key', data),
  activateLicense: (data) => api.post('/auth/owner/activate-key', data),
  getMe: () => api.get('/auth/me'),
};

export const adminApi = {
  getOwners: () => api.get('/admin/owners'),
  createOwner: (data) => api.post('/admin/owners', data),
  updateOwner: (id, data) => api.put(`/admin/owners/${id}`, data),
  deleteOwner: (id) => api.delete(`/admin/owners/${id}`),
  regenerateKey: (id, data) => api.post(`/admin/owners/${id}/regenerate-key`, data),
  getLicenseKeys: () => api.get('/admin/license-keys'),
  changePassword: (data) => api.put('/admin/change-password', data),
};

export const productApi = {
  getAll: (params) => api.get('/products', { params }),
  getByBarcode: (barcode) => api.get(`/products/barcode/${barcode}`),
  getCategories: () => api.get('/products/categories'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const saleApi = {
  create: (data) => api.post('/sales', data),
  getAll: (params) => api.get('/sales', { params }),
  getById: (id) => api.get(`/sales/${id}`),
};

export const statsApi = {
  overview: () => api.get('/stats/overview'),
  daily: (days) => api.get('/stats/daily', { params: { days } }),
  topProducts: (params) => api.get('/stats/top-products', { params }),
  inventory: () => api.get('/stats/inventory'),
};

export default api;
