import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import PrivateRoute from './components/routing/PrivateRoute';
import { AuthProvider } from './context/AuthContext';
function App() {
  return (
    <AuthProvider>
      <Router>
        <HeaderComponent />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route element={<PrivateRoute />}> 
            {/* Protected placeholders; pages will be implemented later */}
            <Route path="/admin" element={<div className='max-w-6xl mx-auto p-4'>Admin Dashboard</div>} />
            <Route path="/manager/events" element={<div className='max-w-6xl mx-auto p-4'>Event Manager</div>} />
            <Route path="/hotel" element={<div className='max-w-6xl mx-auto p-4'>Hotel Manager</div>} />
            <Route path="/bookings" element={<div className='max-w-6xl mx-auto p-4'>My Bookings</div>} />
            <Route path="/profile" element={<div className='max-w-6xl mx-auto p-4'>Edit Profile</div>} />
          </Route>
        </Routes>
        <FooterComponent />
      </Router>
    </AuthProvider>
  );
}

export default App;
