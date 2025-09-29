import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: 'http://localhost:8085/api',
  withCredentials: true, // send cookies if backend uses them
});

// Attach token if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;