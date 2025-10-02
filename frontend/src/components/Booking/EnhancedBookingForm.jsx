import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { providerBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  CalendarDaysIcon,
  ClockIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

/**
 * Enhanced Booking Form Component
 * 
 * Features:
 * - Multi-step form with validation
 * - Real-time form validation
 * - Provider-specific fields
 * - Responsive design
 * - Accessibility support
 * - Error handling
 */
const EnhancedBookingForm = ({ provider, onSuccess, onCancel }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // Form state management
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Form data state
  const [formData, setFormData] = useState({
    // Basic booking information
    booking_date: '',
    start_time: '',
    end_time: '',
    number_of_people: 1,
    
    // Contact information
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    
    // Additional details
    location: '',
    special_requests: '',
    estimated_price: 0,
    
    // Provider-specific fields
    service_details: {}
  });

  // Provider-specific field configurations
  const getProviderSpecificFields = () => {
    if (!provider) return [];
    
    switch (provider.primary_role) {
      case 'tour_guide':
        return [
          {
            key: 'tour_type',
            label: 'Tour Type',
            type: 'select',
            options: ['City Tour', 'Nature Tour', 'Cultural Tour', 'Adventure Tour', 'Custom Tour'],
            required: true
          },
          {
            key: 'tour_location',
            label: 'Preferred Tour Location',
            type: 'text',
            placeholder: 'Enter preferred locations or attractions'
          },
          {
            key: 'languages_required',
            label: 'Language Preferences',
            type: 'multiselect',
            options: ['English', 'Spanish', 'French', 'German', 'Italian', 'Japanese', 'Chinese']
          }
        ];
      
      case 'food_provider':
        return [
          {
            key: 'meal_type',
            label: 'Meal Type',
            type: 'select',
            options: ['Breakfast', 'Lunch', 'Dinner', 'Brunch', 'Catering', 'Custom'],
            required: true
          },
          {
            key: 'cuisine_preference',
            label: 'Cuisine Preferences',
            type: 'multiselect',
            options: ['Italian', 'Chinese', 'Indian', 'Mexican', 'Thai', 'Japanese', 'Mediterranean', 'Local']
          },
          {
            key: 'dietary_restrictions',
            label: 'Dietary Restrictions',
            type: 'multiselect',
            options: ['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Dairy-Free', 'Nut-Free']
          },
          {
            key: 'delivery_address',
            label: 'Delivery Address',
            type: 'textarea',
            placeholder: 'Enter full delivery address if delivery is required'
          }
        ];
      
      case 'event_manager':
        return [
          {
            key: 'event_type',
            label: 'Event Type',
            type: 'select',
            options: ['Wedding', 'Birthday Party', 'Corporate Event', 'Conference', 'Workshop', 'Concert', 'Festival', 'Other'],
            required: true
          },
          {
            key: 'event_venue',
            label: 'Preferred Venue',
            type: 'text',
            placeholder: 'Enter preferred venue or location'
          },
          {
            key: 'event_theme',
            label: 'Event Theme',
            type: 'text',
            placeholder: 'Describe your event theme or style'
          },
          {
            key: 'expected_guests',
            label: 'Expected Number of Guests',
            type: 'number',
            min: 1,
            max: 10000
          }
        ];
      
      case 'hotel_manager':
        return [
          {
            key: 'room_type',
            label: 'Room Type Preference',
            type: 'select',
            options: ['Single', 'Double', 'Twin', 'Suite', 'Family Room', 'Deluxe', 'Standard'],
            required: true
          },
          {
            key: 'check_in_date',
            label: 'Check-in Date',
            type: 'date',
            required: true
          },
          {
            key: 'check_out_date',
            label: 'Check-out Date',
            type: 'date',
            required: true
          },
          {
            key: 'number_of_rooms',
            label: 'Number of Rooms',
            type: 'number',
            min: 1,
            max: 50,
            required: true
          },
          {
            key: 'room_preferences',
            label: 'Room Preferences',
            type: 'multiselect',
            options: ['Sea View', 'Mountain View', 'Balcony', 'Non-Smoking', 'Ground Floor', 'High Floor', 'Quiet Area']
          }
        ];
      
      default:
        return [];
    }
  };

  // Form validation
  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      // Basic information validation
      if (!formData.booking_date) {
        newErrors.booking_date = 'Booking date is required';
      } else if (new Date(formData.booking_date) < new Date()) {
        newErrors.booking_date = 'Booking date cannot be in the past';
      }
      
      if (!formData.number_of_people || formData.number_of_people < 1) {
        newErrors.number_of_people = 'Number of people must be at least 1';
      }
      
      if (formData.start_time && formData.end_time && formData.start_time >= formData.end_time) {
        newErrors.end_time = 'End time must be after start time';
      }
    }
    
    if (step === 2) {
      // Contact information validation
      if (!formData.contact_name.trim()) {
        newErrors.contact_name = 'Contact name is required';
      }
      
      if (!formData.contact_email.trim()) {
        newErrors.contact_email = 'Contact email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.contact_email)) {
        newErrors.contact_email = 'Please enter a valid email address';
      }
      
      if (!formData.contact_phone.trim()) {
        newErrors.contact_phone = 'Contact phone is required';
      } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.contact_phone)) {
        newErrors.contact_phone = 'Please enter a valid phone number';
      }
    }
    
    if (step === 3) {
      // Provider-specific validation
      const providerFields = getProviderSpecificFields();
      providerFields.forEach(field => {
        if (field.required && !formData.service_details[field.key]) {
          newErrors[`service_details.${field.key}`] = `${field.label} is required`;
        }
      });
      
      // Hotel-specific date validation
      if (provider?.primary_role === 'hotel_manager') {
        const checkIn = new Date(formData.service_details.check_in_date);
        const checkOut = new Date(formData.service_details.check_out_date);
        
        if (checkIn >= checkOut) {
          newErrors['service_details.check_out_date'] = 'Check-out date must be after check-in date';
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('service_details.')) {
      const fieldName = name.replace('service_details.', '');
      setFormData(prev => ({
        ...prev,
        service_details: {
          ...prev.service_details,
          [fieldName]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  // Handle multiselect changes
  const handleMultiselectChange = (fieldName, value) => {
    const currentValues = formData.service_details[fieldName] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    
    setFormData(prev => ({
      ...prev,
      service_details: {
        ...prev.service_details,
        [fieldName]: newValues
      }
    }));
  };

  // Navigation functions
  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Submit form
  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setLoading(true);
    
    try {
      const bookingData = {
        provider_id: provider._id,
        provider_type: provider.primary_role,
        ...formData
      };
      
      const response = await providerBookingAPI.createBooking(bookingData);
      
      if (response.success) {
        toast.success('Booking request submitted successfully!');
        if (onSuccess) {
          onSuccess(response.data);
        } else {
          navigate('/bookings');
        }
      } else {
        throw new Error(response.message || 'Failed to create booking');
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error.message || 'Failed to submit booking request');
    } finally {
      setLoading(false);
    }
  };

  // Render form field
  const renderField = (field) => {
    const fieldName = `service_details.${field.key}`;
    const value = formData.service_details[field.key] || '';
    const error = errors[fieldName];
    
    switch (field.type) {
      case 'select':
        return (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            <select
              name={fieldName}
              value={value}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                error ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select {field.label}</option>
              {field.options.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
        );
      
      case 'multiselect':
        return (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {field.options.map(option => (
                <label key={option} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={(value || []).includes(option)}
                    onChange={() => handleMultiselectChange(field.key, option)}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="text-sm text-gray-700">{option}</span>
                </label>
              ))}
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
        );
      
      case 'textarea':
        return (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            <textarea
              name={fieldName}
              value={value}
              onChange={handleInputChange}
              placeholder={field.placeholder}
              rows="3"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                error ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
        );
      
      default:
        return (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label} {field.required && <span className="text-red-500">*</span>}
            </label>
            <input
              type={field.type}
              name={fieldName}
              value={value}
              onChange={handleInputChange}
              placeholder={field.placeholder}
              min={field.min}
              max={field.max}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                error ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
        );
    }
  };

  // Step indicator
  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3, 4].map((step) => (
        <React.Fragment key={step}>
          <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
            step <= currentStep 
              ? 'bg-orange-500 border-orange-500 text-white' 
              : 'border-gray-300 text-gray-400'
          }`}>
            {step < currentStep ? (
              <CheckCircleIcon className="w-5 h-5" />
            ) : (
              <span className="text-sm font-medium">{step}</span>
            )}
          </div>
          {step < 4 && (
            <div className={`w-12 h-0.5 ${
              step < currentStep ? 'bg-orange-500' : 'bg-gray-300'
            }`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  if (!provider) {
    return (
      <div className="text-center py-12">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No Provider Selected</h3>
        <p className="mt-1 text-sm text-gray-500">Please select a provider to create a booking.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onCancel || (() => navigate(-1))}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            <span>Back</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Create Booking</h1>
          <div className="w-20"></div>
        </div>
        
        {/* Provider Info */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center space-x-4">
            <img
              src={provider.profile_picture || '/api/placeholder/60/60'}
              alt={provider.name}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h3 className="font-medium text-gray-900">{provider.name}</h3>
              <p className="text-sm text-gray-600 capitalize">
                {provider.primary_role?.replace('_', ' ')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Step Indicator */}
      <StepIndicator />

      {/* Form Content */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Basic Information</h2>
              <p className="text-gray-600">Tell us about your booking requirements</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <CalendarDaysIcon className="w-4 h-4 inline mr-2" />
                  Booking Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  name="booking_date"
                  value={formData.booking_date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.booking_date ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.booking_date && <p className="text-red-500 text-sm">{errors.booking_date}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <UserIcon className="w-4 h-4 inline mr-2" />
                  Number of People <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="number_of_people"
                  value={formData.number_of_people}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.number_of_people ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.number_of_people && <p className="text-red-500 text-sm">{errors.number_of_people}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <ClockIcon className="w-4 h-4 inline mr-2" />
                  Start Time
                </label>
                <input
                  type="time"
                  name="start_time"
                  value={formData.start_time}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <ClockIcon className="w-4 h-4 inline mr-2" />
                  End Time
                </label>
                <input
                  type="time"
                  name="end_time"
                  value={formData.end_time}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.end_time ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.end_time && <p className="text-red-500 text-sm">{errors.end_time}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <MapPinIcon className="w-4 h-4 inline mr-2" />
                Location/Address
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Service location or meeting point"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>
        )}

        {/* Step 2: Contact Information */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Contact Information</h2>
              <p className="text-gray-600">How can the provider reach you?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <UserIcon className="w-4 h-4 inline mr-2" />
                  Contact Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="contact_name"
                  value={formData.contact_name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.contact_name ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.contact_name && <p className="text-red-500 text-sm">{errors.contact_name}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  <PhoneIcon className="w-4 h-4 inline mr-2" />
                  Contact Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 123-4567"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.contact_phone ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.contact_phone && <p className="text-red-500 text-sm">{errors.contact_phone}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <EnvelopeIcon className="w-4 h-4 inline mr-2" />
                Contact Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="contact_email"
                value={formData.contact_email}
                onChange={handleInputChange}
                placeholder="your.email@example.com"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.contact_email ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.contact_email && <p className="text-red-500 text-sm">{errors.contact_email}</p>}
            </div>
          </div>
        )}

        {/* Step 3: Service Details */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Service Details</h2>
              <p className="text-gray-600">Specific requirements for your {provider.primary_role?.replace('_', ' ')}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {getProviderSpecificFields().map(renderField)}
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Review Your Booking</h2>
              <p className="text-gray-600">Please review all details before submitting</p>
            </div>

            {/* Booking Summary */}
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Basic Information</h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">Date:</span> {formData.booking_date}</p>
                    <p><span className="font-medium">Time:</span> {formData.start_time || 'Not specified'} - {formData.end_time || 'Not specified'}</p>
                    <p><span className="font-medium">People:</span> {formData.number_of_people}</p>
                    {formData.location && <p><span className="font-medium">Location:</span> {formData.location}</p>}
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Contact Information</h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><span className="font-medium">Name:</span> {formData.contact_name}</p>
                    <p><span className="font-medium">Email:</span> {formData.contact_email}</p>
                    <p><span className="font-medium">Phone:</span> {formData.contact_phone}</p>
                  </div>
                </div>
              </div>

              {Object.keys(formData.service_details).length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Service Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                    {Object.entries(formData.service_details).map(([key, value]) => {
                      if (!value) return null;
                      const field = getProviderSpecificFields().find(f => f.key === key);
                      const displayValue = Array.isArray(value) ? value.join(', ') : value;
                      return (
                        <p key={key}>
                          <span className="font-medium">{field?.label || key}:</span> {displayValue}
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Special Requests */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <DocumentTextIcon className="w-4 h-4 inline mr-2" />
                Special Requests or Notes
              </label>
              <textarea
                name="special_requests"
                value={formData.special_requests}
                onChange={handleInputChange}
                rows="4"
                placeholder="Any special requirements, preferences, or additional information..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Estimated Price */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <CurrencyDollarIcon className="w-4 h-4 inline mr-2" />
                Estimated Budget (Optional)
              </label>
              <input
                type="number"
                name="estimated_price"
                value={formData.estimated_price}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500">
                This is optional. The provider will provide a final quote.
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {currentStep < 4 ? (
            <button
              onClick={nextStep}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                'Submit Booking Request'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EnhancedBookingForm;