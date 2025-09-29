import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import TouristForm from './RoleForms/TouristForm';
import TourGuideForm from './RoleForms/TourGuideForm';
import FoodProviderForm from './RoleForms/FoodProviderForm';
import EventManagerForm from './RoleForms/EventManagerForm';
import HotelManagerForm from './RoleForms/HotelManagerForm';

function SignUpPage() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tourist',
    contact_number: '',
    tourist: {},
    tour_guide: {},
    food_provider: {},
    event_manager: {},
    hotel_manager: {}
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const roles = [
    { value: 'tourist', label: 'Tourist', icon: '🏖️', description: 'Explore and book amazing experiences' },
    { value: 'food_provider', label: 'Food Provider', icon: '🍽️', description: 'Offer delicious local cuisine' },
    { value: 'hotel_manager', label: 'Hotel Manager', icon: '🏨', description: 'Manage hotel bookings and services' },
    { value: 'event_manager', label: 'Event Manager', icon: '🎉', description: 'Organize memorable events' },
    { value: 'tour_guide', label: 'Tour Guide', icon: '🗺️', description: 'Share your local expertise' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters long';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, number, and special character';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (!formData.contact_number.trim()) {
      newErrors.contact_number = 'Contact number is required';
    } else if (!/^\+?[\d\s-()]+$/.test(formData.contact_number)) {
      newErrors.contact_number = 'Please enter a valid contact number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    const role = formData.role;
    
    if (role === 'tourist') {
      if (!formData.tourist?.nationality?.trim()) {
        newErrors['tourist.nationality'] = 'Nationality is required';
      }
      if (!formData.tourist?.preferred_language?.trim()) {
        newErrors['tourist.preferred_language'] = 'Preferred language is required';
      }
    } else if (role === 'tour_guide') {
      if (!formData.tour_guide?.bio?.trim()) {
        newErrors['tour_guide.bio'] = 'Bio is required';
      }
      if (!formData.tour_guide?.license_number?.trim()) {
        newErrors['tour_guide.license_number'] = 'License number is required';
      }
      if (!formData.tour_guide?.hourly_rate || formData.tour_guide.hourly_rate <= 0) {
        newErrors['tour_guide.hourly_rate'] = 'Valid hourly rate is required';
      }
      if (!formData.tour_guide?.specializations?.length) {
        newErrors['tour_guide.specializations'] = 'At least one specialization is required';
      }
      if (!formData.tour_guide?.verification_documents?.length) {
        newErrors['tour_guide.verification_documents'] = 'Verification document is required';
      }
    } else if (role === 'food_provider') {
      if (!formData.food_provider?.business_name?.trim()) {
        newErrors['food_provider.business_name'] = 'Business name is required';
      }
      if (!formData.food_provider?.description?.trim()) {
        newErrors['food_provider.description'] = 'Business description is required';
      }
      if (!formData.food_provider?.license_number?.trim()) {
        newErrors['food_provider.license_number'] = 'License number is required';
      }
      if (!formData.food_provider?.cuisine_type?.length) {
        newErrors['food_provider.cuisine_type'] = 'At least one cuisine type is required';
      }
      if (!formData.food_provider?.delivery_areas?.length) {
        newErrors['food_provider.delivery_areas'] = 'At least one delivery area is required';
      }
    } else if (role === 'event_manager') {
      if (!formData.event_manager?.organization_name?.trim()) {
        newErrors['event_manager.organization_name'] = 'Organization name is required';
      }
      if (!formData.event_manager?.description?.trim()) {
        newErrors['event_manager.description'] = 'Description is required';
      }
      if (!formData.event_manager?.license_number?.trim()) {
        newErrors['event_manager.license_number'] = 'License number is required';
      }
      if (!formData.event_manager?.event_categories?.length) {
        newErrors['event_manager.event_categories'] = 'At least one event category is required';
      }
    } else if (role === 'hotel_manager') {
      if (!formData.hotel_manager?.hotel_name?.trim()) {
        newErrors['hotel_manager.hotel_name'] = 'Hotel name is required';
      }
      if (!formData.hotel_manager?.description?.trim()) {
        newErrors['hotel_manager.description'] = 'Hotel description is required';
      }
      if (!formData.hotel_manager?.license_number?.trim()) {
        newErrors['hotel_manager.license_number'] = 'License number is required';
      }
      if (!formData.hotel_manager?.facilities?.length) {
        newErrors['hotel_manager.facilities'] = 'At least one facility is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep2()) {
      return;
    }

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

      await register(submitData);
      navigate('/', { replace: true });
    } catch (error) {
      setErrors({
        general: error.message || 'Registration failed. Please try again.'
      });
    }
  };

  const renderRoleForm = () => {
    switch (formData.role) {
      case 'tourist':
        return <TouristForm formData={formData} handleChange={handleChange} errors={errors} />;
      case 'tour_guide':
        return <TourGuideForm formData={formData} handleChange={handleChange} errors={errors} />;
      case 'food_provider':
        return <FoodProviderForm formData={formData} handleChange={handleChange} errors={errors} />;
      case 'event_manager':
        return <EventManagerForm formData={formData} handleChange={handleChange} errors={errors} />;
      case 'hotel_manager':
        return <HotelManagerForm formData={formData} handleChange={handleChange} errors={errors} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <div className="text-3xl font-bold text-blue-600">🏝️ Tovana</div>
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join Tovana and start your journey
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
              currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
            }`}>
              1
            </div>
            <div className={`flex-1 h-1 mx-4 ${
              currentStep >= 2 ? 'bg-blue-600' : 'bg-gray-300'
            }`}></div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
              currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
            }`}>
              2
            </div>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm text-gray-600">Basic Information</span>
            <span className="text-sm text-gray-600">Role Details</span>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          {errors.general && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full Name *
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.name ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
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
                    autoComplete="email"
                    required
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.email ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                      Password *
                    </label>
                    <div className="mt-1 relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        className={`block w-full px-3 py-2 pr-10 border ${
                          errors.password ? 'border-red-300' : 'border-gray-300'
                        } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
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
                        autoComplete="new-password"
                        required
                        className={`block w-full px-3 py-2 pr-10 border ${
                          errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                        } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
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

                <div>
                  <label htmlFor="contact_number" className="block text-sm font-medium text-gray-700">
                    Contact Number *
                  </label>
                  <input
                    id="contact_number"
                    name="contact_number"
                    type="tel"
                    required
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.contact_number ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
                    placeholder="+94711234567"
                    value={formData.contact_number}
                    onChange={handleChange}
                  />
                  {errors.contact_number && (
                    <p className="mt-1 text-sm text-red-600">{errors.contact_number}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    I want to join as *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {roles.map((role) => (
                      <label
                        key={role.value}
                        className={`relative flex cursor-pointer rounded-lg border p-4 focus:outline-none ${
                          formData.role === role.value
                            ? 'border-blue-600 ring-2 ring-blue-600 bg-blue-50'
                            : 'border-gray-300 bg-white hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="role"
                          value={role.value}
                          className="sr-only"
                          checked={formData.role === role.value}
                          onChange={handleChange}
                        />
                        <div className="flex items-center">
                          <div className="text-2xl mr-3">{role.icon}</div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {role.label}
                            </div>
                            <div className="text-sm text-gray-500">
                              {role.description}
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                {renderRoleForm()}

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Creating Account...
                      </div>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-6 text-center">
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
        </div>
      </div>
    </div>
  );
}

export default SignUpPage;