import axios from 'axios';

// Create an axios instance with a base URL and cookie support
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085/api/v1',
  withCredentials: true // Send cookies with each request
});

export default api;