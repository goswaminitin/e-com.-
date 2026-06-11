/* =============================================
   NovaMart — Auth Context Provider
   
   React Context for authentication state.
   Manages login, signup, logout, and user state.
   Persists JWT to localStorage.
   ============================================= */

'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ---- Load user from localStorage on mount ----
  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = localStorage.getItem('novamart_token');
        const savedUser = localStorage.getItem('novamart_user');

        if (token && savedUser) {
          setUser(JSON.parse(savedUser));

          // Verify token is still valid
          const { data } = await api.get('/auth/me');
          setUser(data.data);
          localStorage.setItem('novamart_user', JSON.stringify(data.data));
        }
      } catch (error) {
        // Token expired or invalid
        localStorage.removeItem('novamart_token');
        localStorage.removeItem('novamart_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // ---- Login ----
  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });

    localStorage.setItem('novamart_token', data.data.token);
    localStorage.setItem('novamart_user', JSON.stringify(data.data));
    setUser(data.data);

    return data.data;
  }, []);

  // ---- Signup ----
  const signup = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/signup', { name, email, password });

    localStorage.setItem('novamart_token', data.data.token);
    localStorage.setItem('novamart_user', JSON.stringify(data.data));
    setUser(data.data);

    return data.data;
  }, []);

  // ---- Logout ----
  const logout = useCallback(() => {
    localStorage.removeItem('novamart_token');
    localStorage.removeItem('novamart_user');
    setUser(null);
  }, []);

  // ---- Forgot Password ----
  const forgotPassword = useCallback(async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  }, []);

  // ---- Update Profile ----
  const updateProfile = useCallback(async (updates) => {
    const { data } = await api.put('/auth/update-profile', updates);
    localStorage.setItem('novamart_user', JSON.stringify(data.data));
    setUser(data.data);
    return data.data;
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    login,
    signup,
    logout,
    forgotPassword,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
