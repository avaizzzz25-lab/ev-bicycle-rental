import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common HTTP errors
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          break;
        case 403:
          // Forbidden
          console.error('Access forbidden:', data.message);
          break;
        case 404:
          // Not found
          console.error('Resource not found:', data.message);
          break;
        case 422:
          // Validation error
          console.error('Validation error:', data.errors);
          break;
        case 429:
          // Rate limit exceeded
          console.error('Rate limit exceeded:', data.message);
          break;
        case 500:
          // Server error
          console.error('Server error:', data.message);
          break;
        default:
          console.error('API error:', data.message || 'Unknown error');
      }
    } else if (error.request) {
      // Network error
      console.error('Network error:', error.message);
    } else {
      // Other error
      console.error('Error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData)
};

export const bicycleAPI = {
  getAll: (params) => api.get('/bicycles', { params }),
  getNearby: (params) => api.get('/bicycles/nearby', { params }),
  getById: (id) => api.get(`/bicycles/${id}`),
  reserve: (id, data) => api.post(`/bicycles/${id}/reserve`, data),
  updateLocation: (id, location) => api.put(`/bicycles/${id}/location`, location),
  updateBattery: (id, batteryData) => api.put(`/bicycles/${id}/battery`, batteryData),
  reportIssue: (id, issueData) => api.post(`/bicycles/${id}/report-issue`, issueData)
};

export const rentalAPI = {
  create: (rentalData) => api.post('/rentals', rentalData),
  getActive: () => api.get('/rentals/active'),
  getHistory: (params) => api.get('/rentals/history', { params }),
  getById: (id) => api.get(`/rentals/${id}`),
  extend: (id, extensionData) => api.put(`/rentals/${id}/extend`, extensionData),
  end: (id, endData) => api.put(`/rentals/${id}/end`, endData),
  submitFeedback: (id, feedback) => api.post(`/rentals/${id}/feedback`, feedback)
};

export const paymentAPI = {
  createIntent: (paymentData) => api.post('/payments/create-intent', paymentData),
  confirm: (confirmationData) => api.post('/payments/confirm', confirmationData),
  getHistory: (params) => api.get('/payments/history', { params }),
  requestRefund: (refundData) => api.post('/payments/refund', refundData)
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  uploadAvatar: (formData) => api.post('/users/upload-avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getRentalHistory: (params) => api.get('/users/rental-history', { params }),
  addPaymentMethod: (paymentMethod) => api.post('/users/payment-methods', paymentMethod),
  removePaymentMethod: (id) => api.delete(`/users/payment-methods/${id}`)
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  getBicycles: (params) => api.get('/admin/bicycles', { params }),
  addBicycle: (bicycleData) => api.post('/admin/bicycles', bicycleData),
  updateBicycle: (id, bicycleData) => api.put(`/admin/bicycles/${id}`, bicycleData),
  getRentals: (params) => api.get('/admin/rentals', { params }),
  getAnalytics: (params) => api.get('/admin/analytics', { params })
};

// Utility functions
export const handleApiError = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  } else if (error.response?.data?.errors) {
    return error.response.data.errors.map(err => err.message).join(', ');
  } else if (error.message) {
    return error.message;
  } else {
    return 'An unexpected error occurred';
  }
};

export const isNetworkError = (error) => {
  return !error.response && error.request;
};

export const isValidationError = (error) => {
  return error.response?.status === 422 || error.response?.status === 400;
};

export const isAuthError = (error) => {
  return error.response?.status === 401;
};

export default api;
