import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import FoodPackageList from '../../components/Food/FoodPackageList';
import Alert from '../../components/common/Alert';
import './FoodPackagesPage.css';

const FoodPackagesPage = () => {
  const { user } = useAuth();
  const [alert, setAlert] = useState(null);

  const handleBookingComplete = (bookingData) => {
    setAlert({
      type: 'success',
      message: `Package booked successfully! Order number: ${bookingData.order_number}. You will receive a confirmation email shortly.`
    });
    
    // Scroll to top to show the alert
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="food-packages-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Food Packages</h1>
          <p>Discover delicious meal packages from top food providers across Sri Lanka</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-icon">🍽️</span>
            <div className="stat-info">
              <span className="stat-number">50+</span>
              <span className="stat-label">Packages Available</span>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">👨‍🍳</span>
            <div className="stat-info">
              <span className="stat-number">25+</span>
              <span className="stat-label">Food Providers</span>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">⭐</span>
            <div className="stat-info">
              <span className="stat-number">4.8</span>
              <span className="stat-label">Average Rating</span>
            </div>
          </div>
        </div>
      </div>

      {alert && (
        <div className="alert-container">
          <Alert 
            type={alert.type} 
            message={alert.message} 
            onClose={() => setAlert(null)}
            autoClose={true}
            duration={8000}
          />
        </div>
      )}

      <div className="page-content">
        <FoodPackageList 
          showBookingModal={true}
          onBookingComplete={handleBookingComplete}
        />
      </div>

      <div className="page-footer">
        <div className="footer-content">
          <h3>Why Choose Our Food Packages?</h3>
          <div className="features-grid">
            <div className="feature-card">
              <span className="feature-icon">🚚</span>
              <h4>Fast Delivery</h4>
              <p>Get your food delivered within 30-60 minutes</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">💰</span>
              <h4>Best Prices</h4>
              <p>Competitive prices with special package discounts</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">🥗</span>
              <h4>Fresh Ingredients</h4>
              <p>All meals prepared with fresh, quality ingredients</p>
            </div>
            <div className="feature-card">
              <span className="feature-icon">📱</span>
              <h4>Easy Booking</h4>
              <p>Simple online booking with instant confirmation</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodPackagesPage;