import axios from 'axios';

// Create axios instance with base URL from environment variable.
// The Vite prefix `VITE_` is required for env variables to be exposed to client.
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL,
  withCredentials: true, // send cookies if backend uses them
});

// Attach token to Authorization header if it exists in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;