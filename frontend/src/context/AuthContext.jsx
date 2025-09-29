import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../utils/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const res = await api.me();
        if (isMounted && res?.success) {
          setUser(res.user);
        }
      } catch {}
      if (isMounted) setLoading(false);
    })();
    return () => { isMounted = false; };
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.login({ email, password });
    if (res?.success) {
      setUser(res.user);
    }
    return res;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    if (res?.success) {
      setUser(res.user);
    }
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);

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

