import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import FileUpload from '../../common/FileUpload';

function SignUpPage() {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    contact_number: '',
    role: 'tourist'
  });
  const [roleSpecificData, setRoleSpecificData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const roles = [
    { id: 'tourist', name: 'Tourist', icon: '🏖️' },
    { id: 'food_provider', name: 'Food Provider', icon: '🍽️' },
    { id: 'hotel_manager', name: 'Hotel Manager', icon: '🏨' },
    { id: 'event_manager', name: 'Event Provider', icon: '🎉' },
    { id: 'tour_guide', name: 'Tour Guide', icon: '🗺️' }
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setFormData(prev => ({ ...prev, role }));
    setRoleSpecificData({});
    setErrors({});
    setStep(2);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleRoleSpecificChange = (e) => {
    const { name, value } = e.target;
    setRoleSpecificData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayFieldChange = (field, value) => {
    const array = value.split(',').map(item => item.trim()).filter(item => item);
    setRoleSpecificData(prev => ({
      ...prev,
      [field]: array
    }));
  };

  const validateBasicForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.contact_number) {
      newErrors.contact_number = 'Contact number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateRoleSpecificForm = () => {
    const newErrors = {};

    switch (selectedRole) {
      case 'tourist':
        if (!roleSpecificData.nationality) {
          newErrors.nationality = 'Nationality is required';
        }
        if (!roleSpecificData.preferred_language) {
          newErrors.preferred_language = 'Preferred language is required';
        }
        break;
      case 'food_provider':
        if (!roleSpecificData.business_name) {
          newErrors.business_name = 'Business name is required';
        }
        if (!roleSpecificData.description) {
          newErrors.description = 'Description is required';
        }
        if (!roleSpecificData.license_number) {
          newErrors.license_number = 'License number is required';
        }
        break;
      case 'hotel_manager':
        if (!roleSpecificData.hotel_name) {
          newErrors.hotel_name = 'Hotel name is required';
        }
        if (!roleSpecificData.description) {
          newErrors.description = 'Description is required';
        }
        if (!roleSpecificData.license_number) {
          newErrors.license_number = 'License number is required';
        }
        break;
      case 'event_manager':
        if (!roleSpecificData.organization_name) {
          newErrors.organization_name = 'Organization name is required';
        }
        if (!roleSpecificData.description) {
          newErrors.description = 'Description is required';
        }
        if (!roleSpecificData.license_number) {
          newErrors.license_number = 'License number is required';
        }
        break;
      case 'tour_guide':
        if (!roleSpecificData.experience_level) {
          newErrors.experience_level = 'Experience level is required';
        }
        if (!roleSpecificData.bio) {
          newErrors.bio = 'Bio is required';
        }
        if (!roleSpecificData.license_number) {
          newErrors.license_number = 'License number is required';
        }
        if (!roleSpecificData.hourly_rate) {
          newErrors.hourly_rate = 'Hourly rate is required';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step === 2) {
      if (!validateBasicForm()) {
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!validateRoleSpecificForm()) {
        return;
      }
      
      setLoading(true);
      setMessage('');

      try {
        const userData = {
          ...formData,
          [selectedRole]: roleSpecificData
        };

        const result = await register(userData);
        
        if (result.success) {
          setMessage('Registration successful! Please check your email for verification.');
          setTimeout(() => {
            navigate('/signin');
          }, 2000);
        } else {
          setMessage(result.message || 'Registration failed');
        }
      } catch (error) {
        setMessage('An error occurred during registration');
        console.error('Registration error:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const renderRoleSpecificFields = () => {
    switch (selectedRole) {
      case 'tourist':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nationality</label>
              <input
                type="text"
                name="nationality"
                value={roleSpecificData.nationality || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.nationality ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., Sri Lankan"
              />
              {errors.nationality && (
                <p className="mt-1 text-sm text-red-600">{errors.nationality}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Preferred Language</label>
              <input
                type="text"
                name="preferred_language"
                value={roleSpecificData.preferred_language || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.preferred_language ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., Sinhala"
              />
              {errors.preferred_language && (
                <p className="mt-1 text-sm text-red-600">{errors.preferred_language}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Interests (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.interests ? roleSpecificData.interests.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('interests', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., beaches, wildlife, culture"
              />
            </div>
          </div>
        );

      case 'food_provider':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Business Name</label>
              <input
                type="text"
                name="business_name"
                value={roleSpecificData.business_name || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.business_name ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., Curry House"
              />
              {errors.business_name && (
                <p className="mt-1 text-sm text-red-600">{errors.business_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                value={roleSpecificData.description || ''}
                onChange={handleRoleSpecificChange}
                rows={3}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Describe your food business..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Cuisine Type (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.cuisine_type ? roleSpecificData.cuisine_type.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('cuisine_type', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Sri Lankan, Indian"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="license_number"
                value={roleSpecificData.license_number || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.license_number ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., FP-2025-101"
              />
              {errors.license_number && (
                <p className="mt-1 text-sm text-red-600">{errors.license_number}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Delivery Areas (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.delivery_areas ? roleSpecificData.delivery_areas.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('delivery_areas', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Colombo, Galle"
              />
            </div>
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Hotel Name</label>
              <input
                type="text"
                name="hotel_name"
                value={roleSpecificData.hotel_name || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.hotel_name ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., Grand Hotel"
              />
              {errors.hotel_name && (
                <p className="mt-1 text-sm text-red-600">{errors.hotel_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                value={roleSpecificData.description || ''}
                onChange={handleRoleSpecificChange}
                rows={3}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Describe your hotel..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="license_number"
                value={roleSpecificData.license_number || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.license_number ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., HM-2025-333"
              />
              {errors.license_number && (
                <p className="mt-1 text-sm text-red-600">{errors.license_number}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Facilities (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.facilities ? roleSpecificData.facilities.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('facilities', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., pool, spa, restaurant, conference hall"
              />
            </div>
          </div>
        );

      case 'event_manager':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Organization Name</label>
              <input
                type="text"
                name="organization_name"
                value={roleSpecificData.organization_name || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.organization_name ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., EventPro Lanka"
              />
              {errors.organization_name && (
                <p className="mt-1 text-sm text-red-600">{errors.organization_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                name="description"
                value={roleSpecificData.description || ''}
                onChange={handleRoleSpecificChange}
                rows={3}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Describe your event organization..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="license_number"
                value={roleSpecificData.license_number || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.license_number ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., EM-2025-222"
              />
              {errors.license_number && (
                <p className="mt-1 text-sm text-red-600">{errors.license_number}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Event Categories (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.event_categories ? roleSpecificData.event_categories.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('event_categories', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., weddings, corporate events"
              />
            </div>
          </div>
        );

      case 'tour_guide':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Experience Level</label>
              <select
                name="experience_level"
                value={roleSpecificData.experience_level || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.experience_level ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
              >
                <option value="">Select experience level</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
              {errors.experience_level && (
                <p className="mt-1 text-sm text-red-600">{errors.experience_level}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Bio</label>
              <textarea
                name="bio"
                value={roleSpecificData.bio || ''}
                onChange={handleRoleSpecificChange}
                rows={3}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.bio ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="Tell us about your experience as a tour guide..."
              />
              {errors.bio && (
                <p className="mt-1 text-sm text-red-600">{errors.bio}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Languages Spoken (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.languages_spoken ? roleSpecificData.languages_spoken.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('languages_spoken', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., English, Sinhala, Tamil"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">License Number</label>
              <input
                type="text"
                name="license_number"
                value={roleSpecificData.license_number || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.license_number ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., TG-2025-001"
              />
              {errors.license_number && (
                <p className="mt-1 text-sm text-red-600">{errors.license_number}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Specializations (comma-separated)</label>
              <input
                type="text"
                value={roleSpecificData.specializations ? roleSpecificData.specializations.join(', ') : ''}
                onChange={(e) => handleArrayFieldChange('specializations', e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., wildlife tours, cultural tours"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Hourly Rate (USD)</label>
              <input
                type="number"
                name="hourly_rate"
                value={roleSpecificData.hourly_rate || ''}
                onChange={handleRoleSpecificChange}
                className={`mt-1 block w-full px-3 py-2 border ${
                  errors.hourly_rate ? 'border-red-300' : 'border-gray-300'
                } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., 20"
              />
              {errors.hourly_rate && (
                <p className="mt-1 text-sm text-red-600">{errors.hourly_rate}</p>
              )}
            </div>
            <div>
              <FileUpload
                userId={formData.email} // Using email as temporary ID for file upload
                onUploadSuccess={(files) => {
                  setRoleSpecificData(prev => ({
                    ...prev,
                    verification_documents: files.map(f => f.file)
                  }));
                }}
                onUploadError={(errors) => {
                  console.error('File upload errors:', errors);
                  setMessage('Some files failed to upload. Please try again.');
                }}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {step === 1 && 'Choose your role to get started'}
            {step === 2 && 'Fill in your basic information'}
            {step === 3 && `Complete your ${roles.find(r => r.id === selectedRole)?.name} profile`}
          </p>
        </div>

        {step === 1 && (
          <div className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {roles.map((role) => (
                <button
                  key={role.id}
                  onClick={() => handleRoleSelect(role.id)}
                  className="p-4 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="text-2xl mb-2">{role.icon}</div>
                  <div className="text-sm font-medium text-gray-900">{role.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(step === 2 || step === 3) && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.name ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Enter your full name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.email ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Enter your email"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.password ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Create a password"
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Confirm your password"
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                  <input
                    type="tel"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleChange}
                    className={`mt-1 block w-full px-3 py-2 border ${
                      errors.contact_number ? 'border-red-300' : 'border-gray-300'
                    } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="e.g., +94711234587"
                  />
                  {errors.contact_number && (
                    <p className="mt-1 text-sm text-red-600">{errors.contact_number}</p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && renderRoleSpecificFields()}

            {message && (
              <div className={`text-sm text-center ${
                message.includes('successful') ? 'text-green-600' : 'text-red-600'
              }`}>
                {message}
              </div>
            )}

            <div className="flex justify-between">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back
                </button>
              )}
              
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : step === 3 ? 'Sign up' : 'Continue'}
              </button>
            </div>

            <div className="text-center">
              <span className="text-sm text-gray-600">
                Already have an account?{' '}
                <Link
                  to="/signin"
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Sign in
                </Link>
              </span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default SignUpPage;