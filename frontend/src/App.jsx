import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import HomePage from './pages/Home/HomePage';
import AboutPage from './pages/About/AboutPage';
import SignInPage from './pages/Auth/SignInPage';
import SignUpPage from './pages/Auth/SignUpPage';
import FoodProviderDashboard from './pages/FoodProvider/FoodProviderDashboard';
import FoodItemMnagement from './pages/FoodProvider/FoodItemMnagement';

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
        <Route path="/food-provider-dashboard" element={<FoodProviderDashboard />} />
        <Route path="/food-item-management" element={<FoodItemMnagement />} />

      </Routes>
      {/* Footer Component */}
      <FooterComponent />
    </Router>
  );
}

export default App;
