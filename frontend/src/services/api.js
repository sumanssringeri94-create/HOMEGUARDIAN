// API Service - axios instance configured for our backend
import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
  baseURL: '/api', // Uses the proxy in package.json (http://localhost:5000/api)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach token from localStorage if available (for page refreshes)
const token = localStorage.getItem('hg_token');
if (token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

// Response interceptor: handle token expiry globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('hg_token');
      delete api.defaults.headers.common['Authorization'];
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
