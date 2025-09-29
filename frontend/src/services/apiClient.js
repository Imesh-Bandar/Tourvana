// Lightweight API client using fetch with JSON and optional auth token
const API_BASE_URL = (import.meta?.env?.VITE_API_BASE_URL) || 'http://localhost:8085/api/v1';

let authToken;

export function setAuthToken(token) {
  authToken = token || undefined;
}

// Attempt to load saved token in browser environments
try {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('tv_token');
    if (saved) authToken = saved;
  }
} catch {}

async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    credentials: 'same-origin',
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : await res.text();

  if (!res.ok) {
    const message = (isJson && (data?.message || data?.error?.message)) || res.statusText;
    const error = new Error(message || 'Request failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const apiClient = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  del: (path, options) => request(path, { ...options, method: 'DELETE' }),
};

export default apiClient;

