import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import ForgotPasswordPage from './components/pages/Auth/ForgotPasswordPage';
import ResetPasswordPage from './components/pages/Auth/ResetPasswordPage';
import ProfilePage from './components/pages/Profile/ProfilePage';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import { PublicRoute, ProtectedRoute } from './components/common/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Header Component */}
        <HeaderComponent />
        {/* Define routes */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          
          {/* Public Auth Routes */}
          <Route path="/signin" element={
            <PublicRoute>
              <SignInPage />
            </PublicRoute>
          } />
          <Route path="/signup" element={
            <PublicRoute>
              <SignUpPage />
            </PublicRoute>
          } />
          <Route path="/forgot-password" element={
            <PublicRoute>
              <ForgotPasswordPage />
            </PublicRoute>
          } />
          <Route path="/reset-password/:token" element={
            <PublicRoute>
              <ResetPasswordPage />
            </PublicRoute>
          } />
          
          {/* Protected Routes */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } />
          
          {/* Dashboard Routes - Role-based */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                  <p className="mt-2 text-gray-600">Welcome to your dashboard!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin/*" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                  <p className="mt-2 text-gray-600">Admin panel coming soon!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Tour Guide Routes */}
          <Route path="/guide/*" element={
            <ProtectedRoute allowedRoles={['tour_guide']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Tour Guide Dashboard</h1>
                  <p className="mt-2 text-gray-600">Tour guide panel coming soon!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Food Provider Routes */}
          <Route path="/food-provider/*" element={
            <ProtectedRoute allowedRoles={['food_provider']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Food Provider Dashboard</h1>
                  <p className="mt-2 text-gray-600">Food provider panel coming soon!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Event Manager Routes */}
          <Route path="/event-manager/*" element={
            <ProtectedRoute allowedRoles={['event_manager']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Event Manager Dashboard</h1>
                  <p className="mt-2 text-gray-600">Event manager panel coming soon!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Hotel Manager Routes */}
          <Route path="/hotel-manager/*" element={
            <ProtectedRoute allowedRoles={['hotel_manager']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Hotel Manager Dashboard</h1>
                  <p className="mt-2 text-gray-600">Hotel manager panel coming soon!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Tourist Routes */}
          <Route path="/tours" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Tours</h1>
                  <p className="mt-2 text-gray-600">Browse available tours!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          <Route path="/events" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Events</h1>
                  <p className="mt-2 text-gray-600">Discover exciting events!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          <Route path="/food" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Food</h1>
                  <p className="mt-2 text-gray-600">Find great food options!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          <Route path="/hotels" element={
            <ProtectedRoute allowedRoles={['tourist']}>
              <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-900">Hotels</h1>
                  <p className="mt-2 text-gray-600">Book your accommodation!</p>
                </div>
              </div>
            </ProtectedRoute>
          } />
          
          {/* Unauthorized Page */}
          <Route path="/unauthorized" element={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900">Access Denied</h1>
                <p className="mt-2 text-gray-600">You don't have permission to access this page.</p>
              </div>
            </div>
          } />
          
          {/* 404 Page */}
          <Route path="*" element={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900">Page Not Found</h1>
                <p className="mt-2 text-gray-600">The page you're looking for doesn't exist.</p>
              </div>
            </div>
          } />
        </Routes>
        {/* Footer Component */}
        <FooterComponent />
      </Router>
    </AuthProvider>
  );
}

export default App;
