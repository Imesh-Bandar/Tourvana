import React, { useState, useEffect } from 'react';
import { FaTimes, FaSave, FaUser, FaEnvelope, FaPhone, FaBuilding, FaUserShield } from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './UserModal.css';

const UserModal = ({ mode, user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    role: 'user',
    provider: null,
    providerDetails: {},
    isActive: true,
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const providerOptions = [
    { id: null, name: 'None' },
    { id: 'tovana', name: 'Tovana' },
    { id: 'eventProvider', name: 'Event Provider' },
    { id: 'hotelProvider', name: 'Hotel Provider' },
    { id: 'otherProvider', name: 'Other Provider' }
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

  useEffect(() => {
    if (user && mode !== 'create') {
      setFormData({
        ...user,
        password: '',
        providerDetails: user.providerDetails || {}
      });
    }
  }, [user, mode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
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
    setFormData({
      ...formData,
      providerDetails: {
        ...formData.providerDetails,
        [name]: value
      }
    });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName?.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName?.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (mode === 'create' && !formData.password) {
      newErrors.password = 'Password is required';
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

    try {
      const dataToSend = {
        ...formData,
        providerDetails: formData.provider ? formData.providerDetails : null
      };

      if (mode === 'create') {
        await api.post('/admin/users', dataToSend);
        toast.success('User created successfully');
      } else if (mode === 'edit') {
        // Don't send password if it's empty
        if (!dataToSend.password) {
          delete dataToSend.password;
        }
        await api.put(`/admin/users/${user.id}`, dataToSend);
        toast.success('User updated successfully');
      }
      
      onSave();
    } catch (error) {
      const message = error.response?.data?.message || 'Operation failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const isViewMode = mode === 'view';

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>
            {mode === 'create' && 'Create New User'}
            {mode === 'edit' && 'Edit User'}
            {mode === 'view' && 'User Details'}
          </h2>
          <button className="close-btn" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            <div className="form-group">
              <label>
                <FaUser /> First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                disabled={isViewMode}
                className={errors.firstName ? 'error' : ''}
              />
              {errors.firstName && <span className="error-text">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label>
                <FaUser /> Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                disabled={isViewMode}
                className={errors.lastName ? 'error' : ''}
              />
              {errors.lastName && <span className="error-text">{errors.lastName}</span>}
            </div>

            <div className="form-group">
              <label>
                <FaEnvelope /> Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={isViewMode}
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label>
                <FaPhone /> Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone || ''}
                onChange={handleChange}
                disabled={isViewMode}
              />
            </div>

            <div className="form-group">
              <label>
                <FaBuilding /> Company
              </label>
              <input
                type="text"
                name="company"
                value={formData.company || ''}
                onChange={handleChange}
                disabled={isViewMode}
              />
            </div>

            <div className="form-group">
              <label>
                <FaUserShield /> Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                disabled={isViewMode}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="provider">Provider</option>
              </select>
            </div>

            <div className="form-group">
              <label>Provider Type</label>
              <select
                name="provider"
                value={formData.provider || ''}
                onChange={handleChange}
                disabled={isViewMode}
              >
                {providerOptions.map(option => (
                  <option key={option.id || 'none'} value={option.id || ''}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>

            {!isViewMode && (mode === 'create' || formData.password) && (
              <div className="form-group">
                <label>
                  Password {mode === 'edit' && '(leave blank to keep current)'}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={errors.password ? 'error' : ''}
                />
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>
            )}

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  disabled={isViewMode}
                />
                Active Account
              </label>
            </div>
          </div>

          {/* Provider Specific Fields */}
          {formData.provider && providerSpecificFields[formData.provider] && (
            <div className="provider-section">
              <h3>Provider Information</h3>
              <div className="form-grid">
                {providerSpecificFields[formData.provider].map((field) => (
                  <div key={field.name} className="form-group">
                    <label>{field.label}</label>
                    {field.type === 'select' ? (
                      <select
                        name={field.name}
                        value={formData.providerDetails[field.name] || ''}
                        onChange={handleProviderFieldChange}
                        disabled={isViewMode}
                      >
                        <option value="">Select {field.label}</option>
                        {field.options.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : field.type === 'textarea' ? (
                      <textarea
                        name={field.name}
                        value={formData.providerDetails[field.name] || ''}
                        onChange={handleProviderFieldChange}
                        disabled={isViewMode}
                        rows="3"
                      />
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        value={formData.providerDetails[field.name] || ''}
                        onChange={handleProviderFieldChange}
                        disabled={isViewMode}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {isViewMode && (
            <div className="view-mode-info">
              <div className="info-row">
                <span className="info-label">Created:</span>
                <span>{user?.createdAt ? new Date(user.createdAt).toLocaleString() : 'N/A'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Last Updated:</span>
                <span>{user?.updatedAt ? new Date(user.updatedAt).toLocaleString() : 'N/A'}</span>
              </div>
              {user?.lastLogin && (
                <div className="info-row">
                  <span className="info-label">Last Login:</span>
                  <span>{new Date(user.lastLogin).toLocaleString()}</span>
                </div>
              )}
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            {!isViewMode && (
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <FaSave /> {loading ? 'Saving...' : 'Save'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;