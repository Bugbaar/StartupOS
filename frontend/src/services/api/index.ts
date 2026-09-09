import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Bearer token to all requests
apiClient.interceptors.request.use(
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

// Interceptor to standardize error response
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'An unexpected error occurred';
    let code = 'UNKNOWN_ERROR';
    let details = [];

    if (error.response && error.response.data) {
      const apiErr = error.response.data.error;
      if (apiErr) {
        message = apiErr.message || message;
        code = apiErr.code || code;
        details = apiErr.details || details;
      }
    } else if (error.request) {
      message = 'Cannot connect to backend server. Please verify it is running.';
      code = 'NETWORK_ERROR';
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/app')) {
        window.location.replace('/login');
      }
    }

    return Promise.reject({
      message,
      code,
      details,
      status: error.response?.status,
    });
  }
);

export default apiClient;
