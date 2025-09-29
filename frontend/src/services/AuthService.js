import { API_URL } from '../utils/config';

export default class AuthService {
  static async register(userData) {
    const response = await fetch(`${API_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // send cookies
      body: JSON.stringify(userData),
    });
    return response.json();
  }

  static async login(credentials) {
    const response = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(credentials),
    });
    return response.json();
  }

  static async logout() {
    const response = await fetch(`${API_URL}/api/v1/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    return response.json();
  }

  static async getCurrentUser() {
    const response = await fetch(`${API_URL}/api/v1/auth/me`, {
      method: 'GET',
      credentials: 'include',
    });
    return response.json();
  }
}