let memoryToken: string | null = null;

export function setAuthToken(token: string) {
  memoryToken = token;
  try {
    localStorage.setItem('auth_token', token);
  } catch {}
}

export function getAuthToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    memoryToken = localStorage.getItem('auth_token');
  } catch {}
  return memoryToken;
}

export function clearAuthToken() {
  memoryToken = null;
  try {
    localStorage.removeItem('auth_token');
  } catch {}
}

