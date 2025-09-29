import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import DashboardPage from './components/pages/Dashboard/DashboardPage';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import ProtectedRoute from './components/common/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              style: {
                background: '#10B981',
              },
            },
            error: {
              duration: 5000,
              style: {
                background: '#EF4444',
              },
            },
          }}
        />
        
        {/* Header Component */}
        <HeaderComponent />
        
        {/* Define routes */}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } />
          
          {/* Role-based Protected Routes Examples */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute requiredRoles={['admin']}>
              <DashboardPage />
            </ProtectedRoute>
          } />
          
          <Route path="/tour-guide/dashboard" element={
            <ProtectedRoute requiredRoles={['tour_guide']}>
              <DashboardPage />
            </ProtectedRoute>
          } />

          <Route path="/food-provider/dashboard" element={
            <ProtectedRoute requiredRoles={['food_provider']}>
              <DashboardPage />
            </ProtectedRoute>
          } />

          <Route path="/event-manager/dashboard" element={
            <ProtectedRoute requiredRoles={['event_manager']}>
              <DashboardPage />
            </ProtectedRoute>
          } />

          <Route path="/hotel-manager/dashboard" element={
            <ProtectedRoute requiredRoles={['hotel_manager']}>
              <DashboardPage />
            </ProtectedRoute>
          } />
        </Routes>
        
        {/* Footer Component */}
        <FooterComponent />
      </Router>
    </AuthProvider>
  );
}

export default App;
