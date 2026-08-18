import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('bushra_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('bushra_token');
    if (token) {
      api.getMe()
        .then(res => {
          if (res?.data) {
            setUser(res.data);
            localStorage.setItem('bushra_user', JSON.stringify(res.data));
          }
        })
        .catch(() => {
          localStorage.removeItem('bushra_token');
          localStorage.removeItem('bushra_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  async function login(credentials, maybeCode, maybeRole) {
    let payload = credentials;
    if (typeof credentials === 'string') {
      // Check if phone or email
      if (credentials.includes('@')) {
        payload = { email: credentials, password: maybeCode };
      } else {
        payload = { phone: credentials, pin: maybeCode, role: maybeRole || 'client' };
      }
    }
    const res = await api.login(payload);
    if (res.token) {
      localStorage.setItem('bushra_token', res.token);
    }
    if (res.user || res.data) {
      const u = res.user || res.data;
      setUser(u);
      localStorage.setItem('bushra_user', JSON.stringify(u));
    }
    return res;
  }

  async function register(userData) {
    const res = await api.register(userData);
    if (res.token) {
      localStorage.setItem('bushra_token', res.token);
    }
    if (res.user || res.data) {
      const u = res.user || res.data;
      setUser(u);
      localStorage.setItem('bushra_user', JSON.stringify(u));
    }
    return res;
  }

  function logout() {
    localStorage.removeItem('bushra_token');
    localStorage.removeItem('bushra_user');
    setUser(null);
  }

  const isSuperAdmin = user?.role === 'superadmin';
  const isAdmin = user?.role === 'admin' || isSuperAdmin;
  const isClient = user?.role === 'client' || (!isAdmin && !!user);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isSuperAdmin, isClient }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
