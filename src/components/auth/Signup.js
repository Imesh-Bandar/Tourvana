import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaUser, FaLock, FaEnvelope, FaHome, FaPhone, FaBuilding } from 'react-icons/fa';
import './Auth.css';

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    company: '',
    provider: null
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [selectedTab, setSelectedTab] = useState('tovana');
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [providerFields, setProviderFields] = useState({});
  const { signup } = useAuth();
  const navigate = useNavigate();

  const providers = [
    { id: 'tovana', name: 'Tovana', icon: <FaHome /> },
    { id: 'eventProvider', name: 'Event Provider', icon: '🎪' },
    { id: 'hotelProvider', name: 'Hotel Provider', icon: '🏨' },
    { id: 'otherProvider', name: 'Other Provider', icon: '📦' }
  ];

  const providerSpecificFields = {
    eventProvider: [
      { name: 'eventType', label: 'Event Type', type: 'select', options: ['Conference', 'Wedding', 'Concert', 'Other'] },
      { name: 'capacity', label: 'Max Capacity', type: 'number' },
      { name: 'yearEstablished', label: 'Year Established', type: 'number' }
    ],
    hotelProvider: [
      { name: 'hotelName', label: 'Hotel Name', type: 'text' },
      { name: 'starRating', label: 'Star Rating', type: 'select', options: ['1', '2', '3', '4', '5'] },
      { name: 'roomCount', label: 'Number of Rooms', type: 'number' }
    ],
    otherProvider: [
      { name: 'businessType', label: 'Business Type', type: 'text' },
      { name: 'description', label: 'Description', type: 'textarea' }
    ]
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handleProviderFieldChange = (e) => {
    const { name, value } = e.target;
    setProviderFields({
      ...providerFields,
      [name]: value
    });
  };

  const handleProviderSelect = (providerId) => {
    setSelectedTab(providerId);
    if (providerId !== 'tovana') {
      setSelectedProvider(providerId);
      setFormData({
        ...formData,
        provider: providerId
      });
      // Reset provider fields when switching
      setProviderFields({});
    } else {
      setSelectedProvider(null);
      setFormData({
        ...formData,
        provider: null
      });
      setProviderFields({});
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    const signupData = {
      ...formData,
      providerDetails: selectedProvider ? providerFields : null
    };
    delete signupData.confirmPassword;

    const result = await signup(signupData);

    if (result.success) {
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card signup-card">
        <div className="auth-header">
          <FaHome className="logo-icon" />
          <h1>Create your account</h1>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-row">
            <div className="input-group">
              <label htmlFor="firstName">First Name</label>
              <div className="input-wrapper">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                  className={errors.firstName ? 'error' : ''}
                />
              </div>
              {errors.firstName && <span className="error-text">{errors.firstName}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="lastName">Last Name</label>
              <div className="input-wrapper">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  className={errors.lastName ? 'error' : ''}
                />
              </div>
              {errors.lastName && <span className="error-text">{errors.lastName}</span>}
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className={errors.email ? 'error' : ''}
              />
            </div>
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="input-group">
              <label htmlFor="phone">Phone (optional)</label>
              <div className="input-wrapper">
                <FaPhone className="input-icon" />
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="company">Company (optional)</label>
              <div className="input-wrapper">
                <FaBuilding className="input-icon" />
                <input
                  type="text"
                  id="company"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="Company name"
                />
              </div>
            </div>
          </div>

          {/* Provider Selection Tabs */}
          <div className="provider-tabs">
            <label>Select Provider Type</label>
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

          {/* Provider Specific Fields */}
          {selectedProvider && providerSpecificFields[selectedProvider] && (
            <div className="provider-fields">
              <h3>Provider Information</h3>
              {providerSpecificFields[selectedProvider].map((field) => (
                <div key={field.name} className="input-group">
                  <label htmlFor={field.name}>{field.label}</label>
                  {field.type === 'select' ? (
                    <select
                      id={field.name}
                      name={field.name}
                      value={providerFields[field.name] || ''}
                      onChange={handleProviderFieldChange}
                      className="select-input"
                    >
                      <option value="">Select {field.label}</option>
                      {field.options.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      id={field.name}
                      name={field.name}
                      value={providerFields[field.name] || ''}
                      onChange={handleProviderFieldChange}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      rows="3"
                      className="textarea-input"
                    />
                  ) : (
                    <input
                      type={field.type}
                      id={field.name}
                      name={field.name}
                      value={providerFields[field.name] || ''}
                      onChange={handleProviderFieldChange}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="form-row">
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
                  placeholder="Create password"
                  className={errors.password ? 'error' : ''}
                />
              </div>
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-wrapper">
                <FaLock className="input-icon" />
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  className={errors.confirmPassword ? 'error' : ''}
                />
              </div>
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>
          </div>

          <div className="terms-checkbox">
            <input type="checkbox" id="terms" required />
            <label htmlFor="terms">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </label>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

          <div className="auth-footer">
            <p>Already have an account? <Link to="/login">Log in</Link></p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;