import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  loginApi,
  registerApi,
  getProfileApi,
  upgradePlanApi,
} from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('copycraft_token'));
  const [loading, setLoading] = useState(true);

  // Load user profile on mount if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await getProfileApi();
          setUser(res.data);
        } catch (err) {
          console.warn('Session expired or invalid token:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await loginApi({ email, password });
    const { token: jwtToken, ...userData } = res.data;
    localStorage.setItem('copycraft_token', jwtToken);
    setToken(jwtToken);
    setUser(userData);
    return res;
  };

  const register = async (name, email, password) => {
    const res = await registerApi({ name, email, password });
    const { token: jwtToken, ...userData } = res.data;
    localStorage.setItem('copycraft_token', jwtToken);
    setToken(jwtToken);
    setUser(userData);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('copycraft_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const res = await getProfileApi();
        setUser(res.data);
      } catch (err) {
        console.warn('Failed to refresh user profile:', err);
      }
    }
  };

  const upgradePlan = async (plan) => {
    const res = await upgradePlanApi(plan);
    if (user) {
      setUser((prev) => ({
        ...prev,
        plan: res.data.plan,
        creditsRemaining: res.data.creditsRemaining,
      }));
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        refreshUser,
        upgradePlan,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
