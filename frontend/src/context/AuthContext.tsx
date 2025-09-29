import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { tokenStore } from '../lib/api/client';

type UserRole = 'admin' | 'customer' | 'event_manager' | 'hotel_manager' | 'food_provider' | 'tour_guide';

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  primary_role: UserRole;
  verification_status?: 'pending' | 'approved' | 'rejected';
  roles?: Record<string, unknown>;
  profile_picture?: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  // Stepper will build this shape progressively; keep it generic
  [key: string]: unknown;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
  register: (payload: RegisterPayload) => Promise<void>;
  updateProfile: (formData: FormData) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(tokenStore.get());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(tokenStore.get());
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    setLoading(true);
    try {
      const { data } = await api.post('/api/v1/auth/login', payload);
      const jwt = (data as any)?.token || (data as any)?.accessToken;
      const profile = (data as any)?.user;
      if (jwt) {
        tokenStore.set(jwt);
        setToken(jwt);
      }
      if (profile) setUser(profile);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setLoading(true);
    try {
      await api.post('/api/v1/auth/register', payload);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (formData: FormData) => {
    setLoading(true);
    try {
      const { data } = await api.put('/api/v1/auth/edit/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if ((data as any)?.user) setUser((data as any).user);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    tokenStore.set(null);
    setToken(null);
    setUser(null);
    if (window.location.pathname !== '/signin') {
      window.location.replace('/signin');
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, loading, login, logout, register, updateProfile }),
    [user, token, loading, login, logout, register, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

