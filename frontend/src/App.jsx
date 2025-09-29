import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import SignUpPageNew from './components/pages/Auth/SignUpPageNew';
import ForgotPasswordPage from './components/pages/Auth/ForgotPasswordPage';
import AdminDashboard from './components/pages/Admin/AdminDashboard';
import AdminDashboardNew from './components/pages/Admin/AdminDashboardNew';
import DashboardPage from './components/pages/Dashboard/DashboardPage';
import TouristDashboardNew from './components/pages/Dashboard/TouristDashboardNew';
import ProfilePage from './components/pages/Profile/ProfilePage';
import ProfilePageNew from './components/pages/Profile/ProfilePageNew';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import SettingsPage from './components/pages/Settings/SettingsPage';
// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  if (requireAdmin && !isAdmin()) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route Component (redirect if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  return (
    <Router>
      {/* Header Component */}
      <HeaderComponent />
      
      {/* Define routes */}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        
        {/* Authentication Routes (only accessible when not logged in) */}
        <Route 
          path="/signin" 
          element={
            <PublicRoute>
              <SignInPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/signup" 
          element={
            <PublicRoute>
              <SignUpPage />
            </PublicRoute>
          } 
        />
        <Route 
          path="/signup/new" 
          element={
            <PublicRoute>
              <SignUpPageNew />
            </PublicRoute>
          } 
        />
        <Route 
          path="/forgot-password" 
          element={
            <PublicRoute>
              <ForgotPasswordPage />
            </PublicRoute>
          } 
        />

        {/* Protected Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />

        {/* Protected Admin Routes */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/new" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <AdminDashboardNew />
            </ProtectedRoute>
          } 
        />

        {/* Protected Profile Routes */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile/new" 
          element={
            <ProtectedRoute>
              <ProfilePageNew />
            </ProtectedRoute>
          } 
        />

        {/* Protected Tourist Routes */}
        <Route 
          path="/tourist" 
          element={
            <ProtectedRoute>
              <TouristDashboardNew />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/tourist/:userId" 
          element={
            <ProtectedRoute requireAdmin={true}>
              <TouristDashboardNew />
            </ProtectedRoute>
          } 
        />

        {/* Protected Settings Routes */}
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          } 
        />

        {/* Catch-all route for 404 */}
        <Route 
          path="*" 
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <div className="text-6xl mb-4">🏝️</div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h1>
                <p className="text-gray-600 mb-4">The page you're looking for doesn't exist.</p>
                <a 
                  href="/" 
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Go Home
                </a>
              </div>
            </div>
          } 
        />
      </Routes>
      
      {/* Footer Component */}
      <FooterComponent />
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
