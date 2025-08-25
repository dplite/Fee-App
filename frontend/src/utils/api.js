import axios from 'axios';

// Create axios instance with default configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Include cookies for JWT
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// School API
export const schoolAPI = {
  // Get all schools
  getAllSchools: () => api.get('/schools'),
  
  // Get school by code or ID
  getSchool: (identifier) => api.get(`/schools/${identifier}`),
  
  // Search schools
  searchSchools: (query) => api.get(`/schools/search/${query}`)
};

// Authentication API
export const authAPI = {
  // Student registration
  register: (schoolCode, userData) => 
    api.post('/auth/register', { schoolCode, ...userData }),
  
  // Student login
  login: (schoolCode, email, password) => 
    api.post('/auth/login', { schoolCode, email, password }),
  
  // Logout
  logout: () => api.post('/auth/logout'),
  
  // Get current user
  getCurrentUser: () => api.get('/auth/me'),
  
  // Refresh token
  refreshToken: () => api.post('/auth/refresh'),
  
  // Verify token
  verifyToken: () => api.get('/auth/verify'),
  
  // Update password
  updatePassword: (currentPassword, newPassword) => 
    api.patch('/auth/update-password', { currentPassword, newPassword })
};

// Fee API
export const feeAPI = {
  // Get fee dashboard
  getDashboard: () => api.get('/fees/dashboard'),
  
  // Get pending fees
  getPendingFees: () => api.get('/fees/pending'),
  
  // Get payment history
  getPaymentHistory: (page = 1, limit = 10, academicYear = null) => {
    const params = { page, limit };
    if (academicYear) params.academicYear = academicYear;
    return api.get('/fees/payments', { params });
  },
  
  // Get specific fee details
  getFeeDetails: (feeId) => api.get(`/fees/${feeId}`),
  
  // Get fee structure for current class
  getCurrentFeeStructure: () => api.get('/fees/structure/current')
};

// Payment API
export const paymentAPI = {
  // Create payment order
  createOrder: (feeIds) => api.post('/payments/create-order', { feeIds }),
  
  // Verify payment
  verifyPayment: (paymentData) => api.post('/payments/verify', paymentData),
  
  // Handle payment failure
  reportFailure: (orderData) => api.post('/payments/failure', orderData),
  
  // Get payment status
  getPaymentStatus: (orderId) => api.get(`/payments/status/${orderId}`)
};

// Error handler utility
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error
    const { data } = error.response;
    return {
      message: data.message || 'An error occurred',
      status: error.response.status,
      errors: data.errors || []
    };
  } else if (error.request) {
    // Network error
    return {
      message: 'Network error. Please check your connection.',
      status: 0,
      errors: []
    };
  } else {
    // Other error
    return {
      message: error.message || 'Something went wrong',
      status: 0,
      errors: []
    };
  }
};

export default api;