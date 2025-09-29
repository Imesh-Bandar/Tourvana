import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './components/pages/Home/HomePage';
import AboutPage from './components/pages/About/AboutPage';
import SignInPage from './components/pages/Auth/SignInPage';
import SignUpPage from './components/pages/Auth/SignUpPage';
import HeaderComponent from './components/common/Header/HeaderComponent';
import FooterComponent from './components/common/Footer/FooterComponent';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import AdminDashboardPage from './components/pages/Admin/AdminDashboardPage.jsx';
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
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route element={<ProtectedRoute roles={["admin"]} />}> 
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Route>
        </Routes>
        {/* Footer Component */}
        <FooterComponent />
      </Router>
    </AuthProvider>
  );
}

export default App;
