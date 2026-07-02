import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const client = axios.create({ baseURL: API_URL, timeout: 15000 });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

// ---- Auth ----
export const authAPI = {
  register: (data) => client.post('/auth/register', data).then((r) => r.data),
  login: (data) => client.post('/auth/login', data).then((r) => r.data),
  getMe: () => client.get('/auth/me').then((r) => r.data)
};

// ---- Equipment ----
export const equipmentAPI = {
  getAll: (params) => client.get('/equipment', { params }).then((r) => r.data),
  getById: (id) => client.get(`/equipment/${id}`).then((r) => r.data),
  create: (data) => client.post('/equipment', data).then((r) => r.data),
  update: (id, data) => client.put(`/equipment/${id}`, data).then((r) => r.data),
  delete: (id) => client.delete(`/equipment/${id}`).then((r) => r.data),
  getByCategory: (category) => client.get(`/equipment/category/${category}`).then((r) => r.data),
  search: (q) => client.get('/equipment/search', { params: { q } }).then((r) => r.data),
  getAvailable: () => client.get('/equipment/available').then((r) => r.data)
};

// ---- Bookings ----
export const bookingAPI = {
  getAll: (userId, role) => client.get(`/bookings/user/${userId}`, { params: { role } }).then((r) => r.data),
  getById: (id) => client.get(`/bookings/${id}`).then((r) => r.data),
  create: (data) => client.post('/bookings', data).then((r) => r.data),
  approve: (id) => client.put(`/bookings/${id}/approve`).then((r) => r.data),
  reject: (id) => client.put(`/bookings/${id}/reject`).then((r) => r.data),
  return: (id) => client.put(`/bookings/${id}/return`).then((r) => r.data),
  checkIn: (id, formData) => client.post(`/bookings/${id}/check-in`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then((r) => r.data),
  checkOut: (id, formData) => client.post(`/bookings/${id}/check-out`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then((r) => r.data),
  cancel: (id) => client.delete(`/bookings/${id}`).then((r) => r.data)
};

// ---- Queue ----
export const queueAPI = {
  getQueue: (equipmentId) => client.get(`/queue/${equipmentId}`).then((r) => r.data),
  join: (equipmentId) => client.post(`/queue/${equipmentId}/join`).then((r) => r.data),
  leave: (equipmentId) => client.delete(`/queue/${equipmentId}/leave`).then((r) => r.data),
  getPosition: (equipmentId) => client.get(`/queue/${equipmentId}/position`).then((r) => r.data)
};

// ---- Ratings ----
export const ratingAPI = {
  submit: (data) => client.post('/ratings', data).then((r) => r.data),
  getForUser: (userId) => client.get(`/ratings/user/${userId}`).then((r) => r.data),
  getForEquipment: (id) => client.get(`/ratings/equipment/${id}`).then((r) => r.data)
};

// ---- Users ----
export const userAPI = {
  getProfile: (userId) => client.get(`/users/${userId}`).then((r) => r.data),
  updateProfile: (userId, data) => client.put(`/users/${userId}`, data).then((r) => r.data),
  getTrustScore: (userId) => client.get(`/users/${userId}/trust-score`).then((r) => r.data),
  getHistory: (userId) => client.get(`/users/${userId}/history`).then((r) => r.data)
};

// ---- Notifications ----
export const notificationAPI = {
  get: (params) => client.get('/notifications', { params }).then((r) => r.data),
  markRead: (id) => client.put(`/notifications/${id}/read`).then((r) => r.data),
  delete: (id) => client.delete(`/notifications/${id}`).then((r) => r.data)
};

// ---- Damage reports ----
export const damageReportAPI = {
  file: (data) => client.post('/damage-reports', data).then((r) => r.data),
  getById: (id) => client.get(`/damage-reports/${id}`).then((r) => r.data),
  respond: (id, message) => client.put(`/damage-reports/${id}/respond`, { message }).then((r) => r.data),
  resolve: (id, resolution) => client.put(`/damage-reports/${id}/resolve`, { resolution }).then((r) => r.data)
};

export default client;
