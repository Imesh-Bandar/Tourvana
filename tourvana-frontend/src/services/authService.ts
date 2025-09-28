import api from './api';
import { 
  LoginCredentials, 
  RegisterCredentials, 
  AuthResponse, 
  User, 
  ForgotPasswordData,
  ResetPasswordData 
} from '../types/auth.types';

class AuthService {
  // Register a new user
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', credentials);
    if (response.token) {
      api.setAuthToken(response.token);
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
    }
    return response;
  }

  // Login user
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (response.token) {
      api.setAuthToken(response.token);
      if (response.user) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
    }
    return response;
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } finally {
      api.clearAuthToken();
      localStorage.removeItem('user');
    }
  }

  // Get current user profile
  async getCurrentUser(): Promise<User> {
    const response = await api.get<{ success: boolean; user: User }>('/auth/me');
    return response.user;
  }

  // Forgot password
  async forgotPassword(data: ForgotPasswordData): Promise<AuthResponse> {
    return await api.post<AuthResponse>('/auth/forgot-password', data);
  }

  // Reset password
  async resetPassword(token: string, data: ResetPasswordData): Promise<AuthResponse> {
    return await api.post<AuthResponse>(`/auth/reset-password/${token}`, data);
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }

  // Get stored user
  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  // Update stored user
  updateStoredUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
  }
}

export default new AuthService();