import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, Mail, Phone, Calendar } from 'lucide-react';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-nav">
          <div className="logo">
            <div className="logo-icon">T</div>
            <span>Tovana</span>
          </div>
          <div className="nav-links">
            <a href="/explore">Explore</a>
            <a href="/bookings">Bookings</a>
            <a href="/trips">Trips</a>
            <a href="/messages">Messages</a>
          </div>
          <div className="user-menu">
            <div className="user-info">
              <div className="user-avatar">
                <User size={20} />
              </div>
              <span>{user?.name}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="welcome-section">
          <h1>Welcome back, {user?.name}!</h1>
          <p>You're logged in as a {user?.role?.replace('_', ' ')}</p>
        </div>

        <div className="user-profile">
          <h2>Your Profile</h2>
          <div className="profile-info">
            <div className="info-item">
              <User className="info-icon" size={20} />
              <div>
                <strong>Name:</strong> {user?.name}
              </div>
            </div>
            <div className="info-item">
              <Mail className="info-icon" size={20} />
              <div>
                <strong>Email:</strong> {user?.email}
              </div>
            </div>
            {user?.contact_number && (
              <div className="info-item">
                <Phone className="info-icon" size={20} />
                <div>
                  <strong>Contact:</strong> {user.contact_number}
                </div>
              </div>
            )}
            <div className="info-item">
              <Calendar className="info-icon" size={20} />
              <div>
                <strong>Role:</strong> {user?.role?.replace('_', ' ')}
              </div>
            </div>
            {user?.verification_status && (
              <div className="info-item">
                <div className="verification-status">
                  <strong>Status:</strong> 
                  <span className={`status-badge ${user.verification_status}`}>
                    {user.verification_status}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-grid">
            <div className="action-card">
              <h3>Explore Services</h3>
              <p>Find tours, food, events, and hotels</p>
              <button className="action-btn">Explore</button>
            </div>
            <div className="action-card">
              <h3>My Bookings</h3>
              <p>View and manage your bookings</p>
              <button className="action-btn">View Bookings</button>
            </div>
            <div className="action-card">
              <h3>Profile Settings</h3>
              <p>Update your profile information</p>
              <button className="action-btn">Edit Profile</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;