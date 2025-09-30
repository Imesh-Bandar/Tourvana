import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import HomePage from './pages/Home/HomePage';
import AboutPage from './pages/About/AboutPage';
import SignInPage from './pages/Auth/SignInPage';
import SignUpPage from './pages/Auth/SignUpPage';
import TouristDashboard from './pages/dashboard/TouristDashboard';
import AdminDashboardPage from './pages/dashboard/AdminDashboardPage';
import ProfilePage from './pages/profiles/ProfilePage';
import DashboardRouter from './components/dashboard/DashboardRouter';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';

// Component to conditionally render header and footer
const Layout = ({ children }) => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.includes('/dashboard') || 
                          location.pathname.includes('/profile') || 
                          location.pathname.includes('/admin') ||
                          location.pathname.includes('/guide') ||
                          location.pathname.includes('/food') ||
                          location.pathname.includes('/events') ||
                          location.pathname.includes('/hotel');

  return (
    <>
      {!isDashboardRoute && <HeaderComponent />}
      {children}
      {!isDashboardRoute && <FooterComponent />}
    </>
  );
};

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          
          {/* Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardRouter />} />
          <Route path="/tourist/dashboard" element={<TouristDashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          
          {/* Profile Routes */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/guide/profile" element={<ProfilePage />} />
          <Route path="/food/profile" element={<ProfilePage />} />
          <Route path="/events/profile" element={<ProfilePage />} />
          <Route path="/hotel/profile" element={<ProfilePage />} />
          
          {/* Role-specific Dashboard Routes */}
          <Route path="/guide/dashboard" element={<TouristDashboard />} />
          <Route path="/food/dashboard" element={<TouristDashboard />} />
          <Route path="/events/dashboard" element={<TouristDashboard />} />
          <Route path="/hotel/dashboard" element={<TouristDashboard />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
