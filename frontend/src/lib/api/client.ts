import axios, { AxiosError } from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085';

let inMemoryToken: string | null = null;

export const tokenStore = {
  get(): string | null {
    if (inMemoryToken) return inMemoryToken;
    try {
      return localStorage.getItem('auth_token');
    } catch {
      return null;
    }
  },
  set(token: string | null) {
    inMemoryToken = token;
    try {
      if (token) localStorage.setItem('auth_token', token);
      else localStorage.removeItem('auth_token');
    } catch {
      /* ignore */
    }
  },
};

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      tokenStore.set(null);
      const currentPath = window.location.pathname + window.location.search;
      const loginUrl = `/signin?next=${encodeURIComponent(currentPath)}`;
      if (window.location.pathname !== '/signin') {
        window.location.replace(loginUrl);
      }
    }
    return Promise.reject(error);
  }
);

export default api;

