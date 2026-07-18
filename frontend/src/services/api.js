import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3000/api',
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== AUTHENTICATION ====================
export const login = async (email, password) => {
  const response = await API.post('/auth/login', { email, password });
  return response;
};

export const register = async (userData) => {
  const response = await API.post('/auth/register/customer', {
    name: userData.name,
    email: userData.email,
    password: userData.password,
    company: userData.company || '',
    phone: userData.phone || ''
  });
  return response;
};

export const forgotPassword = async (email) => {
  const response = await API.post('/auth/forgot-password', { email });
  return response;
};

export const resetPassword = async (token, password) => {
  const response = await API.post(`/auth/reset-password/${token}`, { password });
  return response;
};

export const logout = async () => {
  const response = await API.post('/auth/logout');
  return response;
};

// ==================== USERS ====================
export const getAllUsers = async () => {
  const response = await API.get('/auth/admin/users');
  return response;
};

export const createUser = async (userData) => {
  const response = await API.post('/auth/register/agent', userData);
  return response;
};

export const updateUser = async (id, userData) => {
  const response = await API.put(`/auth/admin/users/${id}`, userData);
  return response;
};

export const deleteUser = async (id) => {
  const response = await API.delete(`/auth/admin/users/${id}`);
  return response;
};

export const getAllAgents = async () => {
  const response = await API.get('/auth/agents');
  return response;
};

export const getAgents = async () => {
  const response = await API.get('/auth/agents');
  return response;
};

// ==================== TICKETS ====================
export const createTicket = async (ticketData) => {
  const response = await API.post('/tickets', ticketData);
  return response;
};

export const getMyTickets = async () => {
  const response = await API.get('/tickets/my-tickets');
  return response;
};

export const getAssignedTickets = async () => {
  const response = await API.get('/tickets/assigned');
  return response;
};

export const getAllTickets = async () => {
  const response = await API.get('/tickets/all');
  return response;
};

export const getTicket = async (id) => {
  const response = await API.get(`/tickets/${id}`);
  return response;
};

export const addTicketUpdate = async (id, message) => {
  const response = await API.post(`/tickets/${id}/updates`, { message });
  return response;
};

export const updateTicketStatus = async (id, status) => {
  const response = await API.put(`/tickets/${id}/status`, { status });
  return response;
};

export const assignTicket = async (id, agentId) => {
  const response = await API.put(`/tickets/${id}/assign`, { agent_id: agentId });
  return response;
};

export const getTicketStats = async () => {
  const response = await API.get('/tickets/stats');
  return response;
};

export const uploadProfilePicture = async (profilePicture) => {
  const response = await API.post('/auth/upload-profile-picture', { profilePicture });
  return response;
};

export const getProfile = async () => {
  const response = await API.get('/auth/profile');
  return response;
};

export const getWeeklyStats = async (weekOffset = 0) => {
  const response = await API.get(`/tickets/weekly-stats?week=${weekOffset}`);
  return response;
};

export const deleteTicket = async (id) => {
  const response = await API.delete(`/tickets/${id}`);
  return response;
};

export const deleteAllTickets = async () => {
  const response = await API.delete('/tickets/all');
  return response;
};

export const updateUserProfile = async (userData) => {
  const response = await API.put('/auth/profile', userData);
  return response;
};

export const updateUserByAdmin = async (id, userData) => {
  const response = await API.put(`/auth/admin/users/${id}`, userData);
  return response;
};

// ==================== KNOWLEDGE BASE ====================
export const getArticles = async () => {
  const response = await API.get('/knowledge-base/articles');
  return response;
};

export const getArticle = async (id) => {
  const response = await API.get(`/knowledge-base/articles/${id}`);
  return response;
};

export const getPopularArticles = async () => {
  const response = await API.get('/knowledge-base/popular');
  return response;
};

export const searchArticles = async (query) => {
  const response = await API.get(`/knowledge-base/search?q=${query}`);
  return response;
};

export const smartSearch = async (query) => {
  const response = await API.get(`/knowledge-base/smart-search?q=${query}`);
  return response;
};

export const getSuggestions = async (description) => {
  const response = await API.get(`/knowledge-base/suggestions?desc=${encodeURIComponent(description)}`);
  return response;
};

export const articleFeedback = async (id, helpful) => {
  const response = await API.post(`/knowledge-base/articles/${id}/feedback`, { helpful });
  return response;
};

// ==================== CATEGORIES ====================
export const getCategories = async () => {
  const response = await API.get('/categories');
  return response;
};

export const createCategory = async (categoryData) => {
  const response = await API.post('/categories', categoryData);
  return response;
};

export const deleteCategory = async (id) => {
  const response = await API.delete(`/categories/${id}`);
  return response;
};

export const updateTicketCategory = async (id, category) => {
  const response = await API.put(`/tickets/${id}/category`, { category });
  return response;
};

// ==================== NOTIFICATIONS ====================
export const getNotifications = async () => {
  const response = await API.get('/notifications');
  return response;
};

export const markNotificationRead = async (id) => {
  const response = await API.put(`/notifications/${id}/read`);
  return response;
};

export const markAllNotificationsRead = async () => {
  const response = await API.put('/notifications/read-all');
  return response;
};

export default API;
