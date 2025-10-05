import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { providerBookingAPI, searchAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  UserIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

/**
 * CreateProviderBooking Component
 * 
 * A clean, user-friendly booking form for tourists to book services from providers.
 * Supports all provider types: tour_guide, food_provider, event_manager, hotel_manager
 * 
 * Features:
 * - Auto-fills user contact information
 * - Real-time form validation
 * - Provider-specific fields
 * - Estimated pricing
 * - Responsive design
 */
const CreateProviderBooking = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { providerId } = useParams();

  // State Management
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [provider, setProvider] = useState(null);
  const [errors, setErrors] = useState({});

  // Form Data State
  const [formData, setFormData] = useState({
    provider_id: providerId || '',
    provider_type: '',
    booking_date: '',
    start_time: '',
    end_time: '',
    number_of_people: 1,
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    location: '',
    special_requests: '',
    estimated_price: 0,
    service_details: {}
  });

  // Provider type configurations
  const providerTypeConfig = {
    tour_guide: {
      label: 'Tour Guide',
      icon: '🗺️',
      color: 'green',
      fields: ['tour_type', 'tour_location', 'languages_required']
    },
    food_provider: {
      label: 'Food Provider',
      icon: '🍔',
      color: 'orange',
      fields: ['meal_type', 'cuisine_preference', 'dietary_restrictions', 'delivery_address']
    },
    event_manager: {
      label: 'Event Manager',
      icon: '🎉',
      color: 'purple',
      fields: ['event_type', 'event_venue', 'event_theme', 'expected_guests']
    },
    hotel_manager: {
      label: 'Hotel Manager',
      icon: '🏨',
      color: 'blue',
      fields: ['room_type', 'check_in_date', 'check_out_date', 'number_of_rooms', 'room_preferences']
    }
  };

  // Helper: derive provider id and type from various shapes
  const getProviderId = (providerObj) => {
    if (!providerObj) return null;
    return providerObj.id || providerObj._id || null;
  };

  const getProviderType = (providerObj) => {
    if (!providerObj) return null;
    return providerObj.primary_role || providerObj.role || providerObj.provider_type || null;
  };

  // Fetch provider details on mount
  useEffect(() => {
    if (providerId) {
      fetchProviderDetails();
    }
    
    // Pre-fill from location state if available
    if (location.state?.provider) {
      const providerData = location.state.provider;
      setProvider(providerData);
      setFormData(prev => ({
        ...prev,
        provider_id: providerData._id || providerData.id,
        provider_type: providerData.primary_role || providerData.role || providerData.provider_type
      }));
    }
  }, [providerId, location.state]);

  // Update form data when provider is loaded
  useEffect(() => {
    if (provider && (!formData.provider_id || !formData.provider_type)) {
      setFormData(prev => ({
        ...prev,
        provider_id: prev.provider_id || provider._id || provider.id,
        provider_type: prev.provider_type || provider.primary_role || provider.role || provider.provider_type
      }));
    }
  }, [provider, formData.provider_id, formData.provider_type]);

  // Fetch provider details
  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getProviderDetails(providerId);
      if (response.success) {
        setProvider(response.data);
        setFormData(prev => ({
          ...prev,
          provider_id: response.data._id || response.data.id,
          provider_type: response.data.primary_role || response.data.role || response.data.provider_type
        }));
      }
    } catch (error) {
      console.error('Error fetching provider:', error);
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Handle service detail changes
  const handleServiceDetailChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      service_details: {
        ...prev.service_details,
        [field]: value
      }
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Check if provider is available (either from state or form data)
    const currentProviderId = formData.provider_id || provider?._id || provider?.id || providerId;
    const currentProviderType = formData.provider_type || provider?.primary_role || provider?.role || provider?.provider_type;

    if (!currentProviderId) {
      newErrors.provider_id = 'Provider is required';
      console.error('Validation failed: Missing provider_id', { formData, provider, providerId });
    }
    if (!currentProviderType || currentProviderType === '') {
      newErrors.provider_type = 'Provider type is required';
      console.error('Validation failed: Missing provider_type', { formData, provider });
    }
    if (!formData.booking_date) newErrors.booking_date = 'Booking date is required';
    if (!formData.number_of_people || formData.number_of_people < 1) {
      newErrors.number_of_people = 'Number of people must be at least 1';
    }
    if (!formData.contact_name?.trim()) newErrors.contact_name = 'Contact name is required';
    if (!formData.contact_email?.trim()) newErrors.contact_email = 'Contact email is required';
    if (!formData.contact_phone?.trim()) newErrors.contact_phone = 'Contact phone is required';

    // Validate date is in the future
    if (formData.booking_date) {
      const selectedDate = new Date(formData.booking_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.booking_date = 'Booking date must be in the future';
      }
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.contact_email && !emailRegex.test(formData.contact_email)) {
      newErrors.contact_email = 'Invalid email format';
    }

    setErrors(newErrors);
    
    // Log validation results for debugging
    if (Object.keys(newErrors).length > 0) {
      console.error('Form validation failed:', newErrors);
      console.log('Current form data:', formData);
      console.log('Current provider:', provider);
    }
    
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ensure provider data is set in form data before validation
    const updatedFormData = {
      ...formData,
      provider_id: formData.provider_id || provider?._id || provider?.id || providerId,
      provider_type: formData.provider_type || provider?.primary_role || provider?.role || provider?.provider_type
    };

    // Update form data state
    setFormData(updatedFormData);

    // Validate form with updated data
    const validationErrors = {};

    // Check if provider is available (either from state or form data)
    const currentProviderId = updatedFormData.provider_id;
    const currentProviderType = updatedFormData.provider_type;

    if (!currentProviderId) {
      validationErrors.provider_id = 'Provider is required';
      console.error('Validation failed: Missing provider_id', { updatedFormData, provider, providerId });
    }
    if (!currentProviderType || currentProviderType === '') {
      validationErrors.provider_type = 'Provider type is required';
      console.error('Validation failed: Missing provider_type', { updatedFormData, provider });
    }
    if (!updatedFormData.booking_date) validationErrors.booking_date = 'Booking date is required';
    if (!updatedFormData.number_of_people || updatedFormData.number_of_people < 1) {
      validationErrors.number_of_people = 'Number of people must be at least 1';
    }
    if (!updatedFormData.contact_name?.trim()) validationErrors.contact_name = 'Contact name is required';
    if (!updatedFormData.contact_email?.trim()) validationErrors.contact_email = 'Contact email is required';
    if (!updatedFormData.contact_phone?.trim()) validationErrors.contact_phone = 'Contact phone is required';

    // Validate date is in the future
    if (updatedFormData.booking_date) {
      const selectedDate = new Date(updatedFormData.booking_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        validationErrors.booking_date = 'Booking date must be in the future';
      }
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (updatedFormData.contact_email && !emailRegex.test(updatedFormData.contact_email)) {
      validationErrors.contact_email = 'Invalid email format';
    }

    // Update errors state
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      // Show specific error messages instead of generic message
      const errorMessages = Object.values(validationErrors).filter(Boolean);
      if (errorMessages.length > 0) {
        toast.error(errorMessages[0]); // Show the first specific error
      } else {
        toast.error('Please check all required fields and try again');
      }
      console.error('Form validation failed:', validationErrors);
      console.log('Current form data:', updatedFormData);
      console.log('Current provider:', provider);
      return;
    }

    try {
      setSubmitting(true);

      const response = await providerBookingAPI.createBooking(updatedFormData);

      if (response.success) {
        toast.success('Booking request submitted successfully!');
        
        // Navigate to bookings page
        setTimeout(() => {
          navigate('/tourist/bookings');
        }, 1500);
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading provider details...</p>
        </div>
      </div>
    );
  }

  const config = provider ? providerTypeConfig[provider.primary_role || provider.role || provider.provider_type] : null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {effectiveConfig && (
                <div className={`w-16 h-16 bg-${effectiveConfig.color}-100 rounded-full flex items-center justify-center text-3xl`}>
                  {effectiveConfig.icon}
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Book a Service</h1>
                {provider && (
                  <p className="text-gray-600 mt-1">
                    with <span className="font-semibold text-orange-600">{provider.name}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-6">
          {/* Error Display for Provider Issues */}
          {(errors.provider_id || errors.provider_type) && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <InformationCircleIcon className="h-5 w-5 text-red-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Provider Information Missing</h3>
                  <div className="mt-2 text-sm text-red-700">
                    {errors.provider_id && <p>• {errors.provider_id}</p>}
                    {errors.provider_type && <p>• {errors.provider_type}</p>}
                    <p className="mt-2">Please try refreshing the page or go back and select the provider again.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Service Information */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <InformationCircleIcon className="w-6 h-6 mr-2 text-orange-500" />
              Service Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Booking Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Booking Date *
                </label>
                <input
                  type="date"
                  name="booking_date"
                  value={formData.booking_date}
                  onChange={handleChange}
                  min={getMinDate()}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.booking_date ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.booking_date && (
                  <p className="text-red-500 text-sm mt-1">{errors.booking_date}</p>
                )}
              </div>

              {/* Number of People */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <UserGroupIcon className="w-4 h-4 inline mr-1" />
                  Number of People *
                </label>
                <input
                  type="number"
                  name="number_of_people"
                  value={formData.number_of_people}
                  onChange={handleChange}
                  min="1"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.number_of_people ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.number_of_people && (
                  <p className="text-red-500 text-sm mt-1">{errors.number_of_people}</p>
                )}
              </div>

              {/* Start Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <ClockIcon className="w-4 h-4 inline mr-1" />
                  Start Time
                </label>
                <input
                  type="time"
                  name="start_time"
                  value={formData.start_time}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              {/* End Time */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <ClockIcon className="w-4 h-4 inline mr-1" />
                  End Time
                </label>
                <input
                  type="time"
                  name="end_time"
                  value={formData.end_time}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              {/* Location */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPinIcon className="w-4 h-4 inline mr-1" />
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter service location"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <UserIcon className="w-6 h-6 mr-2 text-orange-500" />
              Contact Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contact Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="contact_name"
                  value={formData.contact_name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.contact_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.contact_name && (
                  <p className="text-red-500 text-sm mt-1">{errors.contact_name}</p>
                )}
              </div>

              {/* Contact Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <EnvelopeIcon className="w-4 h-4 inline mr-1" />
                  Email Address *
                </label>
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.contact_email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.contact_email && (
                  <p className="text-red-500 text-sm mt-1">{errors.contact_email}</p>
                )}
              </div>

              {/* Contact Phone */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <PhoneIcon className="w-4 h-4 inline mr-1" />
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 123-4567"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                    errors.contact_phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.contact_phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.contact_phone}</p>
                )}
              </div>
            </div>
          </div>

          {/* Special Requests */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <ChatBubbleLeftRightIcon className="w-6 h-6 mr-2 text-orange-500" />
              Special Requests
            </h2>
            <textarea
              name="special_requests"
              value={formData.special_requests}
              onChange={handleChange}
              rows={4}
              placeholder="Any special requirements or requests? (Optional)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Estimated Price */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CurrencyDollarIcon className="w-6 h-6 text-orange-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">Estimated Price</span>
              </div>
              <div>
                <input
                  type="number"
                  name="estimated_price"
                  value={formData.estimated_price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-32 px-3 py-2 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-right"
                />
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              The provider will confirm the final price after reviewing your booking request.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="w-5 h-5 mr-2" />
                  Submit Booking Request
                </>
              )}
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
          <div className="flex">
            <InformationCircleIcon className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-blue-900 mb-1">Booking Process</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Your booking request will be sent to the provider for review</li>
                <li>• The provider will approve or reject your request</li>
                <li>• You'll receive a notification once the provider responds</li>
                <li>• Final pricing will be confirmed by the provider</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateProviderBooking;
