import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Signup = ({ onSignup }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tourist'
  });

  const [providerData, setProviderData] = useState({
    businessName: '',
    businessType: '',
    licenseNumber: '',
    address: '',
    phone: '',
    description: '',
    website: '',
    capacity: '',
    specialties: []
  });

  const roles = [
    { value: 'tourist', label: 'Tourist' },
    { value: 'foodProvider', label: 'Food Provider' },
    { value: 'hotelManager', label: 'Hotel Manager' },
    { value: 'eventProvider', label: 'Event Provider' },
    { value: 'tourGuide', label: 'Tour Guide' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleProviderChange = (e) => {
    setProviderData({
      ...providerData,
      [e.target.name]: e.target.value
    });
  };

  const handleSpecialtyChange = (e) => {
    const value = e.target.value;
    if (e.target.checked) {
      setProviderData({
        ...providerData,
        specialties: [...providerData.specialties, value]
      });
    } else {
      setProviderData({
        ...providerData,
        specialties: providerData.specialties.filter(s => s !== value)
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    // Simulate signup - in real app, this would make an API call
    const mockUser = {
      id: Date.now(),
      name: formData.fullName,
      email: formData.email,
      role: formData.role,
      providerData: ['foodProvider', 'hotelManager', 'eventProvider', 'tourGuide'].includes(formData.role) ? providerData : null
    };
    
    onSignup(mockUser);
  };

  const isProvider = ['foodProvider', 'hotelManager', 'eventProvider', 'tourGuide'].includes(formData.role);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full">
        <div className="card">
          <h2 className="text-3xl font-bold text-center mb-6">
            Create your account
          </h2>
          
          <form onSubmit={handleSubmit}>
            {/* Role Selection */}
            <div className="mb-6">
              <label className="form-label">Select your role</label>
              <div className="role-grid">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    className={`role-button ${formData.role === role.value ? 'selected' : ''}`}
                    onClick={() => setFormData({ ...formData, role: role.value })}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Information */}
            <div className="form-group">
              <label htmlFor="fullName" className="form-label">Full name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="form-input"
                placeholder="Full name"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Email"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Password"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">Confirm password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="form-input"
                placeholder="Confirm password"
                required
              />
            </div>

            {/* Provider-specific fields */}
            {isProvider && (
              <div className="provider-form">
                <h3>Business Information</h3>
                
                <div className="form-group">
                  <label htmlFor="businessName" className="form-label">Business Name</label>
                  <input
                    type="text"
                    id="businessName"
                    name="businessName"
                    value={providerData.businessName}
                    onChange={handleProviderChange}
                    className="form-input"
                    placeholder="Enter your business name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="businessType" className="form-label">Business Type</label>
                  <input
                    type="text"
                    id="businessType"
                    name="businessType"
                    value={providerData.businessType}
                    onChange={handleProviderChange}
                    className="form-input"
                    placeholder="e.g., Restaurant, Hotel, Event Venue, Tour Company"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="licenseNumber" className="form-label">License Number</label>
                  <input
                    type="text"
                    id="licenseNumber"
                    name="licenseNumber"
                    value={providerData.licenseNumber}
                    onChange={handleProviderChange}
                    className="form-input"
                    placeholder="Enter your business license number"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address" className="form-label">Business Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={providerData.address}
                    onChange={handleProviderChange}
                    className="form-input"
                    placeholder="Enter your business address"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={providerData.phone}
                    onChange={handleProviderChange}
                    className="form-input"
                    placeholder="Enter your phone number"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="website" className="form-label">Website (Optional)</label>
                  <input
                    type="url"
                    id="website"
                    name="website"
                    value={providerData.website}
                    onChange={handleProviderChange}
                    className="form-input"
                    placeholder="https://yourwebsite.com"
                  />
                </div>

                {formData.role === 'hotelManager' && (
                  <div className="form-group">
                    <label htmlFor="capacity" className="form-label">Room Capacity</label>
                    <input
                      type="number"
                      id="capacity"
                      name="capacity"
                      value={providerData.capacity}
                      onChange={handleProviderChange}
                      className="form-input"
                      placeholder="Number of rooms"
                      required
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Specialties</label>
                  <div className="flex flex-wrap gap-4">
                    {getSpecialtiesForRole(formData.role).map((specialty) => (
                      <label key={specialty} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          value={specialty}
                          checked={providerData.specialties.includes(specialty)}
                          onChange={handleSpecialtyChange}
                        />
                        <span>{specialty}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description" className="form-label">Business Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={providerData.description}
                    onChange={handleProviderChange}
                    className="form-input"
                    rows="4"
                    placeholder="Describe your business and services"
                    required
                  />
                </div>
              </div>
            )}
            
            <div className="text-center mb-6">
              <span className="text-gray-600">
                By signing up, you agree to our{' '}
                <a href="#" className="text-link">Terms of Service</a> and{' '}
                <a href="#" className="text-link">Privacy Policy</a>
              </span>
            </div>
            
            <button type="submit" className="btn btn-primary w-full">
              Sign up
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Helper function to get specialties based on role
const getSpecialtiesForRole = (role) => {
  const specialties = {
    foodProvider: ['Fine Dining', 'Street Food', 'Vegetarian', 'Vegan', 'Seafood', 'Italian', 'Asian', 'Mexican', 'Mediterranean'],
    hotelManager: ['Luxury', 'Budget', 'Boutique', 'Business', 'Family-friendly', 'Pet-friendly', 'Spa', 'Resort', 'Hostel'],
    eventProvider: ['Weddings', 'Corporate Events', 'Birthday Parties', 'Conferences', 'Concert Venues', 'Outdoor Events', 'Private Parties'],
    tourGuide: ['Historical Tours', 'Food Tours', 'Adventure Tours', 'Cultural Tours', 'Nature Tours', 'City Tours', 'Museum Tours', 'Photography Tours']
  };
  
  return specialties[role] || [];
};

export default Signup;