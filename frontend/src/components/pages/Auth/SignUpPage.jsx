import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { validationHelpers, roleHelpers } from '../../../services/authAPI';

function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tourist',
    contact_number: '',
    // Role-specific data
    tourist: {
      nationality: '',
      preferred_language: '',
      interests: []
    },
    tour_guide: {
      experience_level: 'beginner',
      bio: '',
      languages_spoken: ['English'],
      license_number: '',
      specializations: [],
      hourly_rate: 0
    },
    food_provider: {
      business_name: '',
      description: '',
      cuisine_type: [],
      license_number: '',
      delivery_areas: []
    },
    event_manager: {
      organization_name: '',
      description: '',
      license_number: '',
      event_categories: []
    },
    hotel_manager: {
      hotel_name: '',
      description: '',
      license_number: '',
      facilities: []
    }
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { register, isAuthenticated, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  // Clear errors when component mounts
  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('.')) {
      // Handle nested role-specific data
      const [role, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [role]: {
          ...prev[role],
          [field]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }

    // Clear specific field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleArrayChange = (role, field, value) => {
    setFormData(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [field]: value.split(',').map(item => item.trim()).filter(item => item)
      }
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    // Basic validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (!validationHelpers.validateName(formData.name)) {
      newErrors.name = 'Name must be between 2 and 100 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validationHelpers.validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    const passwordValidation = validationHelpers.validatePassword(formData.password);
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!passwordValidation.isValid) {
      newErrors.password = Object.values(passwordValidation.errors).filter(Boolean)[0];
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.role) {
      newErrors.role = 'Please select a role';
    }

    // Role-specific validation
    if (formData.role === 'tour_guide') {
      if (!formData.tour_guide.bio.trim()) {
        newErrors['tour_guide.bio'] = 'Bio is required for tour guides';
      }
    }

    if (formData.role === 'food_provider') {
      if (!formData.food_provider.business_name.trim()) {
        newErrors['food_provider.business_name'] = 'Business name is required for food providers';
      }
    }

    if (formData.role === 'event_manager') {
      if (!formData.event_manager.organization_name.trim()) {
        newErrors['event_manager.organization_name'] = 'Organization name is required for event managers';
      }
    }

    if (formData.role === 'hotel_manager') {
      if (!formData.hotel_manager.hotel_name.trim()) {
        newErrors['hotel_manager.hotel_name'] = 'Hotel name is required for hotel managers';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    clearError();

    try {
      // Prepare data for API
      const submitData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        contact_number: formData.contact_number,
        [formData.role]: formData[formData.role]
      };

      const result = await register(submitData);
      
      if (result.success) {
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      } else {
        setErrors({ general: result.message || 'Registration failed' });
      }
    } catch (err) {
      setErrors({ general: err.message || 'An unexpected error occurred' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderRoleSpecificFields = () => {
    switch (formData.role) {
      case 'tour_guide':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Tour Guide Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Experience Level</label>
              <select
                name="tour_guide.experience_level"
                value={formData.tour_guide.experience_level}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
                <option value="master">Master</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Bio *</label>
              <textarea
                name="tour_guide.bio"
                value={formData.tour_guide.bio}
                onChange={handleChange}
                rows={3}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  errors['tour_guide.bio'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Tell us about yourself and your experience as a tour guide"
              />
              {errors['tour_guide.bio'] && (
                <p className="mt-1 text-sm text-red-600">{errors['tour_guide.bio']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Languages Spoken</label>
              <input
                type="text"
                value={formData.tour_guide.languages_spoken.join(', ')}
                onChange={(e) => handleArrayChange('tour_guide', 'languages_spoken', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="English, Spanish, French (comma separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="tour_guide.license_number"
                value={formData.tour_guide.license_number}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your tour guide license number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Specializations</label>
              <input
                type="text"
                value={formData.tour_guide.specializations.join(', ')}
                onChange={(e) => handleArrayChange('tour_guide', 'specializations', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Historical tours, Nature walks, Food tours (comma separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Hourly Rate ($)</label>
              <input
                type="number"
                name="tour_guide.hourly_rate"
                value={formData.tour_guide.hourly_rate}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="25.00"
              />
            </div>
          </div>
        );

      case 'food_provider':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Food Provider Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Business Name *</label>
              <input
                type="text"
                name="food_provider.business_name"
                value={formData.food_provider.business_name}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  errors['food_provider.business_name'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Your restaurant or food business name"
              />
              {errors['food_provider.business_name'] && (
                <p className="mt-1 text-sm text-red-600">{errors['food_provider.business_name']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="food_provider.description"
                value={formData.food_provider.description}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your food business and specialties"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Cuisine Types</label>
              <input
                type="text"
                value={formData.food_provider.cuisine_type.join(', ')}
                onChange={(e) => handleArrayChange('food_provider', 'cuisine_type', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Italian, Mexican, Asian, Local (comma separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="food_provider.license_number"
                value={formData.food_provider.license_number}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your food business license number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Delivery Areas</label>
              <input
                type="text"
                value={formData.food_provider.delivery_areas.join(', ')}
                onChange={(e) => handleArrayChange('food_provider', 'delivery_areas', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Downtown, Beach area, Airport (comma separated)"
              />
            </div>
          </div>
        );

      case 'event_manager':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Event Manager Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Organization Name *</label>
              <input
                type="text"
                name="event_manager.organization_name"
                value={formData.event_manager.organization_name}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  errors['event_manager.organization_name'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Your event management organization name"
              />
              {errors['event_manager.organization_name'] && (
                <p className="mt-1 text-sm text-red-600">{errors['event_manager.organization_name']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="event_manager.description"
                value={formData.event_manager.description}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your event management services"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Event Categories</label>
              <input
                type="text"
                value={formData.event_manager.event_categories.join(', ')}
                onChange={(e) => handleArrayChange('event_manager', 'event_categories', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Corporate events, Weddings, Conferences, Parties (comma separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="event_manager.license_number"
                value={formData.event_manager.license_number}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your event management license number"
              />
            </div>
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Hotel Manager Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Hotel Name *</label>
              <input
                type="text"
                name="hotel_manager.hotel_name"
                value={formData.hotel_manager.hotel_name}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${
                  errors['hotel_manager.hotel_name'] ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Your hotel name"
              />
              {errors['hotel_manager.hotel_name'] && (
                <p className="mt-1 text-sm text-red-600">{errors['hotel_manager.hotel_name']}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="hotel_manager.description"
                value={formData.hotel_manager.description}
                onChange={handleChange}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your hotel and its amenities"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Facilities</label>
              <input
                type="text"
                value={formData.hotel_manager.facilities.join(', ')}
                onChange={(e) => handleArrayChange('hotel_manager', 'facilities', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Pool, Gym, Restaurant, Spa, WiFi (comma separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="hotel_manager.license_number"
                value={formData.hotel_manager.license_number}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your hotel license number"
              />
            </div>
          </div>
        );

      case 'tourist':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Tourist Information</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">Nationality</label>
              <input
                type="text"
                name="tourist.nationality"
                value={formData.tourist.nationality}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your nationality"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Preferred Language</label>
              <input
                type="text"
                name="tourist.preferred_language"
                value={formData.tourist.preferred_language}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Your preferred language"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Interests</label>
              <input
                type="text"
                value={formData.tourist.interests.join(', ')}
                onChange={(e) => handleArrayChange('tourist', 'interests', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="History, Nature, Food, Adventure, Culture (comma separated)"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            Join Tourvana
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Create your account and start your journey
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* General Error Message */}
            {(error || errors.general) && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
                {error || errors.general}
              </div>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full Name *
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.name ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.email ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter your email"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact_number" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  id="contact_number"
                  name="contact_number"
                  type="tel"
                  value={formData.contact_number}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your phone number"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      className={`block w-full px-3 py-2 pr-10 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.password ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`block w-full px-3 py-2 pr-10 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Your Role *
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { value: 'tourist', label: 'Tourist', description: 'Explore and book tours' },
                  { value: 'tour_guide', label: 'Tour Guide', description: 'Provide guided tours' },
                  { value: 'food_provider', label: 'Food Provider', description: 'Offer food services' },
                  { value: 'event_manager', label: 'Event Manager', description: 'Organize events' },
                  { value: 'hotel_manager', label: 'Hotel Manager', description: 'Manage accommodations' }
                ].map((role) => (
                  <div key={role.value} className="relative">
                    <input
                      type="radio"
                      id={role.value}
                      name="role"
                      value={role.value}
                      checked={formData.role === role.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <label
                      htmlFor={role.value}
                      className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                        formData.role === role.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium text-gray-900">{role.label}</div>
                      <div className="text-sm text-gray-500">{role.description}</div>
                    </label>
                  </div>
                ))}
              </div>
              {errors.role && (
                <p className="mt-1 text-sm text-red-600">{errors.role}</p>
              )}
            </div>

            {/* Role-specific fields */}
            {renderRoleSpecificFields()}

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                  isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            {/* Sign In Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                  to="/signin"
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SignUpPage;