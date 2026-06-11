/* =============================================
   NovaMart — API Client (Axios Wrapper)
   
   Centralized HTTP client with:
   - Base URL configuration
   - JWT token auto-injection
   - Response error handling
   - Auto-logout on 401
   ============================================= */

import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// ---- Request Interceptor: Attach JWT token ----
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('novamart_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response Interceptor: Handle errors ----
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;

      // Auto-logout on 401
      if (status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('novamart_token');
        localStorage.removeItem('novamart_user');
        // Only redirect if not already on auth page
        if (!window.location.pathname.includes('/auth/')) {
          window.location.href = '/auth/login';
        }
      }

      // Return the error message from the API
      const message = data?.message || 'Something went wrong';
      return Promise.reject(new Error(message));
    }

    if (error.request) {
      return Promise.reject(new Error('Network error — please check your connection'));
    }

    return Promise.reject(error);
  }
);

export default api;
