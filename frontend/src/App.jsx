import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import ProviderDetailPage from './components/pages/Provider/ProviderDetailPage';
import TouristDashboard from './components/pages/Dashboard/TouristDashboard';
import TestAPI from './components/TestAPI';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';

function App() {
  return (
    <Router>
      {/* Header Component */}
      <HeaderComponent />
      {/* Define routes */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/provider/:id" element={<ProviderDetailPage />} />
        <Route path="/dashboard" element={<TouristDashboard />} />
        <Route path="/test-api" element={<TestAPI />} />
      </Routes>
      {/* Footer Component */}
      <FooterComponent />
    </Router>
  );
}

export default App;
