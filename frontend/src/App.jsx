import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import HeaderComponent from './components/common/Header/HeaderComponent';
import ProtectedRoute from './router/ProtectedRoute.jsx';
import FooterComponent from './components/common/Footer/FooterComponent';
function App() {
  return (
    <Router>
      {/* Header Component */}
      <HeaderComponent />
      {/* Define routes */}
      <Routes>
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
      </Routes>
      {/* Footer Component */}
      <FooterComponent />
    </Router>
  );
}

export default App;
