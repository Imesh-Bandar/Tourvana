import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import Login from '@/pages/auth/Login';

// Mock the API
vi.mock('@/lib/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

const MockedLogin = () => (
  <BrowserRouter>
    <AuthProvider>
      <Login />
    </AuthProvider>
  </BrowserRouter>
);

describe('Login Component', () => {
  it('renders login form', () => {
    render(<MockedLogin />);
    
    expect(screen.getByText('Welcome to Tourvana')).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    render(<MockedLogin />);
    
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });
  });

  it('shows admin test credentials', () => {
    render(<MockedLogin />);
    
    expect(screen.getByText('Test Admin Credentials:')).toBeInTheDocument();
    expect(screen.getByText('admin@tourvana.com')).toBeInTheDocument();
    expect(screen.getByText('Admin@123')).toBeInTheDocument();
  });
});