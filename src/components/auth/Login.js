import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUser, FaLock, FaHome } from 'react-icons/fa';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    provider: null
  });
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('tovana');
  const { login } = useAuth();
  const navigate = useNavigate();

  const providers = [
    { id: 'tovana', name: 'Tovana', icon: <FaHome /> },
    { id: 'google', name: 'Google', icon: '🔍' },
    { id: 'facebook', name: 'Facebook', icon: '📘' },
    { id: 'microsoft', name: 'Microsoft', icon: '🪟' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleProviderSelect = (providerId) => {
    setSelectedTab(providerId);
    setFormData({
      ...formData,
      provider: providerId === 'tovana' ? null : providerId
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(
      formData.email, 
      formData.password,
      formData.provider
    );

    if (result.success) {
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaHome className="logo-icon" />
          <h1>Welcome Back to Tovana</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <FaUser className="input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <FaLock className="input-icon" />
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          {/* Provider Selection Tabs */}
          <div className="provider-tabs">
            <label>Select Provider (optional)</label>
            <div className="tabs-container">
              {providers.map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  className={`provider-tab ${selectedTab === provider.id ? 'active' : ''}`}
                  onClick={() => handleProviderSelect(provider.id)}
                >
                  <span className="provider-icon">{provider.icon}</span>
                  <span>{provider.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-footer">
            <Link to="/forgot-password" className="forgot-link">
              Forgot password?
            </Link>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>

          <div className="auth-footer">
            <p>Don't have an account? <Link to="/signup">Sign up</Link></p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;