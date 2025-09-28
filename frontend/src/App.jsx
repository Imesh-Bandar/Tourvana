import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import EnhancedSignInPage from './components/pages/Auth/EnhancedSignInPage';
import EnhancedSignUpPage from './components/pages/Auth/EnhancedSignUpPage';
import EnhancedForgotPasswordPage from './components/pages/Auth/EnhancedForgotPasswordPage';
import ForgotPasswordPage from './components/pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from './components/pages/Auth/ResetPasswordPage';
import Dashboard from './components/pages/Dashboard/Dashboard';
import EnhancedDashboard from './components/pages/Dashboard/EnhancedDashboard';
import AdminDashboard from './components/pages/Admin/AdminDashboard';
import UserManagement from './components/pages/Admin/UserManagement';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import ProtectedRoute from './components/common/ProtectedRoute';

// Create MUI theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#3B82F6', // Blue
      light: '#60A5FA',
      dark: '#1E40AF',
    },
    secondary: {
      main: '#8B5CF6', // Purple
      light: '#A78BFA',
      dark: '#5B21B6',
    },
    background: {
      default: '#F8FAFC',
      paper: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
    },
    h2: {
      fontWeight: 600,
    },
    h3: {
      fontWeight: 600,
    },
    h4: {
      fontWeight: 600,
    },
    h5: {
      fontWeight: 500,
    },
    h6: {
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '8px',
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          {/* Header Component - Hidden on auth pages */}
          <Routes>
            <Route path="/signin" element={<div />} />
            <Route path="/signup" element={<div />} />
            <Route path="/forgot-password" element={<div />} />
            <Route path="/reset-password/:token" element={<div />} />
            <Route path="*" element={<HeaderComponent />} />
          </Routes>
          
          {/* Define routes */}
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            
            {/* Enhanced Auth Routes */}
            <Route path="/signin" element={<EnhancedSignInPage />} />
            <Route path="/signup" element={<EnhancedSignUpPage />} />
            <Route path="/forgot-password" element={<EnhancedForgotPasswordPage />} />
            
            {/* Legacy Auth Routes (fallback) */}
            <Route path="/signin-legacy" element={<SignInPage />} />
            <Route path="/signup-legacy" element={<SignUpPage />} />
            <Route path="/forgot-password-legacy" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <EnhancedDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/dashboard-legacy" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />

            {/* Admin Routes */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin/users" 
              element={
                <ProtectedRoute adminOnly={true}>
                  <UserManagement />
                </ProtectedRoute>
              } 
            />
          </Routes>
          
          {/* Footer Component - Hidden on auth pages */}
          <Routes>
            <Route path="/signin" element={<div />} />
            <Route path="/signup" element={<div />} />
            <Route path="/forgot-password" element={<div />} />
            <Route path="/reset-password/:token" element={<div />} />
            <Route path="*" element={<FooterComponent />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
