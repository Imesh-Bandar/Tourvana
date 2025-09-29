import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient, setAuthToken } from '../services/apiClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMe = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/auth/me');
      const fetchedUser = res?.user || res?.data?.user || null;
      setUser(fetchedUser);
      setError(null);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = typeof window !== 'undefined' ? window.localStorage.getItem('tv_token') : null;
      if (saved) setAuthToken(saved);
    } catch {}
    fetchMe();
  }, [fetchMe]);

  const login = useCallback(async (credentials) => {
    const res = await apiClient.post('/auth/login', credentials);
    const token = res?.token || res?.data?.token;
    if (token) {
      try { if (typeof window !== 'undefined') window.localStorage.setItem('tv_token', token); } catch {}
      setAuthToken(token);
    }
    const nextUser = res?.user || res?.data?.user || null;
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await apiClient.post('/auth/register', payload);
    const token = res?.token || res?.data?.token;
    if (token) {
      try { if (typeof window !== 'undefined') window.localStorage.setItem('tv_token', token); } catch {}
      setAuthToken(token);
    }
    const nextUser = res?.user || res?.data?.user || null;
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout', {});
    } finally {
      try { if (typeof window !== 'undefined') window.localStorage.removeItem('tv_token'); } catch {}
      setAuthToken(undefined);
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, loading, error, login, register, logout, refresh: fetchMe }), [user, loading, error, login, register, logout, fetchMe]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

