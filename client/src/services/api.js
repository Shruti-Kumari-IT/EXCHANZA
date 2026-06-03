import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Lazy store getter — avoids circular dependency at module init time
const getStore = () => import('../store').then(m => m.store);
let _store = null;
const lazyStore = () => {
  if (_store) return _store;
  // synchronous fallback after first async load
  return null;
};

// Pre-load the store asynchronously so interceptors can use it synchronously
import('../store').then(m => { _store = m.store; });

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - attach token
api.interceptors.request.use((config) => {
  const store = lazyStore();
  if (store) {
    const token = store.getState().auth.token;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor - handle token expiry
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const store = await getStore();
      const refreshToken = store.getState().auth.refreshToken;
      if (refreshToken) {
        try {
          const res = await axios.post(`${BASE_URL}/auth/refresh-token`, { refreshToken });
          const { token } = res.data.data;
          store.dispatch({ type: 'auth/setToken', payload: token });
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        } catch {
          const { logout } = await import('../store/slices/authSlice');
          store.dispatch(logout());
        }
      } else {
        const { logout } = await import('../store/slices/authSlice');
        store.dispatch(logout());
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

// ── Auth ──────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (otp) => api.post('/auth/verify-email', { otp }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
};

// ── Users ─────────────────────────────
export const userAPI = {
  getUser: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put('/users/profile', data),
  exploreUsers: (params) => api.get('/users/explore', { params }),
  getRecommendations: () => api.get('/users/recommendations'),
  getLeaderboard: (params) => api.get('/users/leaderboard', { params }),
  getUserStats: (id) => api.get(`/users/${id}/stats`),
  toggleFollow: (id) => api.post(`/users/${id}/follow`),
};

// ── Exchanges ─────────────────────────
export const exchangeAPI = {
  sendRequest: (data) => api.post('/exchanges', data),
  respondToRequest: (id, data) => api.patch(`/exchanges/${id}/respond`, data),
  getMyExchanges: (params) => api.get('/exchanges', { params }),
  getExchange: (id) => api.get(`/exchanges/${id}`),
  completeExchange: (id) => api.patch(`/exchanges/${id}/complete`),
};

// ── Messages ──────────────────────────
export const messageAPI = {
  getConversations: () => api.get('/messages'),
  getMessages: (convId, params) => api.get(`/messages/${convId}`, { params }),
  sendMessage: (convId, data) => api.post(`/messages/${convId}`, data),
  createOrGetConversation: (userId) => api.post('/messages/conversation', { userId }),
};

// ── Sessions ──────────────────────────
export const sessionAPI = {
  scheduleSession: (data) => api.post('/sessions', data),
  getMySessions: (params) => api.get('/sessions', { params }),
  completeSession: (id) => api.patch(`/sessions/${id}/complete`),
  rateSession: (id, data) => api.patch(`/sessions/${id}/rate`, data),
  cancelSession: (id, data) => api.patch(`/sessions/${id}/cancel`, data),
};

// ── Communities ───────────────────────
export const communityAPI = {
  getCommunities: (params) => api.get('/communities', { params }),
  createCommunity: (data) => api.post('/communities', data),
  getCommunity: (id) => api.get(`/communities/${id}`),
  toggleMembership: (id) => api.post(`/communities/${id}/join`),
  getPosts: (communityId, params) => api.get(`/communities/${communityId}/posts`, { params }),
  createPost: (communityId, data) => api.post(`/communities/${communityId}/posts`, data),
  toggleLike: (postId) => api.post(`/communities/posts/${postId}/like`),
  addComment: (postId, content) => api.post(`/communities/posts/${postId}/comments`, { content }),
};

// ── Notifications ─────────────────────
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (ids) => api.patch('/notifications/read', { ids }),
  markAllRead: () => api.patch('/notifications/read-all'),
};

// ── Skills ────────────────────────────
export const skillAPI = {
  getCategories: () => api.get('/skills/categories'),
  getPopularSkills: () => api.get('/skills/popular'),
  searchSkills: (q) => api.get('/skills/search', { params: { q } }),
};

// ── Admin ─────────────────────────────
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  banUser: (id, reason) => api.patch(`/admin/users/${id}/ban`, { reason }),
  unbanUser: (id) => api.patch(`/admin/users/${id}/unban`),
  deletePost: (id) => api.delete(`/admin/posts/${id}`),
};

export default api;
