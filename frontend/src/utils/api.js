const API_BASE = '/api/v1';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = isJson ? data?.message || 'Request failed' : data;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // Admin
  getUsers: () => request('/admin/users'),
  getRoleCounts: () => request('/admin/users/role-count'),
  getPending: (providerType = 'all', { full } = {}) => {
    const query = new URLSearchParams();
    if (full) query.set('full', 'true');
    return request(`/admin/users/pending-verification/${providerType}${query.toString() ? `?${query}` : ''}`);
  },
  approveProvider: (providerId) => request(`/admin/users/approve/${providerId}`, { method: 'PUT' }),
  verifyProvider: (providerType, body) => request(`/admin/users/verify/${providerType}`, { method: 'PUT', body }),
};

export default api;

