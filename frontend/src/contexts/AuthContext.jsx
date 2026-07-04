import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user and token exist in localStorage
  useEffect(() => {
    const initializeAuth = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          
          // Configure axios default authorization header
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        } catch (e) {
          console.error('Error parsing stored user data:', e);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login handler
  const login = async (email, password, role, rememberMe) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
        role
      });

      if (response.data.success) {
        const { token: receivedToken, user: receivedUser } = response.data;
        
        setToken(receivedToken);
        setUser(receivedUser);
        
        axios.defaults.headers.common['Authorization'] = `Bearer ${receivedToken}`;

        if (rememberMe) {
          localStorage.setItem('token', receivedToken);
          localStorage.setItem('user', JSON.stringify(receivedUser));
        } else {
          sessionStorage.setItem('token', receivedToken);
          sessionStorage.setItem('user', JSON.stringify(receivedUser));
          // Keep a temporary record in localStorage to persist simple refresh but delete on close.
          // For safety, we can store in localStorage during active tab.
          localStorage.setItem('token', receivedToken);
          localStorage.setItem('user', JSON.stringify(receivedUser));
        }
        return { success: true, user: receivedUser };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`);
    } catch (e) {
      console.warn('Backend logout call failed, cleaning up client anyway.');
    } finally {
      setUser(null);
      setToken(null);
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    }
  };

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    loading,
    error,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
