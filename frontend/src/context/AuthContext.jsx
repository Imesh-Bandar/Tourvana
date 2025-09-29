import React, { createContext, useContext, useEffect, useReducer } from 'react';
import api from '../utils/api.js';

const AuthContext = createContext();

const initialState = {
  user: null,
  loading: true // loading true until we fetch current user
};

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, loading: false };
    case 'CLEAR_USER':
      return { ...state, user: null, loading: false };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Fetch current user from backend
  const fetchCurrentUser = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const res = await api.get('/auth/me');
      dispatch({ type: 'SET_USER', payload: res.data.data || res.data.user });
    } catch (err) {
      dispatch({ type: 'CLEAR_USER' });
    }
  };

  // On mount, try to fetch user
  useEffect(() => {
    fetchCurrentUser();
  }, []);

  // Register
  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    dispatch({ type: 'SET_USER', payload: res.data.user });
    return res.data;
  };

  // Login
  const login = async (formData) => {
    const res = await api.post('/auth/login', formData);
    dispatch({ type: 'SET_USER', payload: res.data.user });
    return res.data;
  };

  // Logout
  const logout = async () => {
    await api.post('/auth/logout');
    dispatch({ type: 'CLEAR_USER' });
  };

  const value = {
    ...state,
    register,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}