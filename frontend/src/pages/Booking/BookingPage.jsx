import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  CalendarDaysIcon,
  ClockIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { authAPI } from '../../services/api';

const BookingPage = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const provider = location.state?.provider;

  const [bookingData, setBookingData] = useState({
    service_date: '',
    service_time: '',
    duration: '2',
    group_size: '1',
    special_requests: '',
    contact_number: user?.contact_number || '',
    contact_email: user?.email || '',
    location: '',
    additional_info: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState(0);

  // Redirect if not authenticated or not a tourist
  useEffect(() => {
    if (!user) {
      navigate('/signin', { state: { from: `/booking/${providerId}` } });
      return;
    }
    
    if (user.role !== 'tourist') {
      navigate('/unauthorized');
      return;
    }
  }, [user, navigate, providerId]);

  // Calculate estimated cost
  useEffect(() => {
    if (provider?.hourly_rate && bookingData.duration) {
      const cost = parseFloat(provider.hourly_rate) * parseFloat(bookingData.duration);
      setEstimatedCost(cost);
    }
  }, [provider?.hourly_rate, bookingData.duration]);

  const handleInputChange = (field, value) => {
    setBookingData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const bookingPayload = {
        provider_id: providerId,
        provider_type: provider?.role || 'tour_guide',
        service_date: bookingData.service_date,
        service_time: bookingData.service_time,
        duration: parseFloat(bookingData.duration),
        group_size: parseInt(bookingData.group_size),
        total_cost: estimatedCost,
        special_requests: bookingData.special_requests,
        contact_number: bookingData.contact_number,
        contact_email: bookingData.contact_email,
        location: bookingData.location,
        additional_info: bookingData.additional_info,
        status: 'pending'
      };

      const response = await authAPI.post('/api/v1/bookings/create', bookingPayload);

      if (response.data.success) {
        setSuccess(true);
        // Show success message for 3 seconds then redirect
        setTimeout(() => {
          navigate('/tourist/dashboard', { 
            state: { 
              message: 'Booking request submitted successfully! The provider will respond soon.',
              bookingId: response.data.data.booking_id 
            } 
          });
        }, 3000);
      } else {
        throw new Error(response.data.message || 'Booking failed');
      }
    } catch (error) {
      console.error('Booking error:', error);
      setError(error.response?.data?.message || error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const getServiceTypeLabel = () => {
    switch (provider?.role) {
      case 'food_provider':
        return 'Food Service';
      case 'tour_guide':
        return 'Tour Guide Service';
      case 'event_manager':
        return 'Event Planning';
      case 'hotel_manager':
        return 'Accommodation';
      default:
        return 'Service';
    }
  };

  const getDurationOptions = () => {
    switch (provider?.role) {
      case 'food_provider':
        return [
          { value: '1', label: '1 hour' },
          { value: '2', label: '2 hours' },
          { value: '3', label: '3 hours' }
        ];
      case 'tour_guide':
        return [
          { value: '2', label: '2 hours' },
          { value: '4', label: '4 hours' },
          { value: '6', label: '6 hours' },
          { value: '8', label: 'Full day (8 hours)' }
        ];
      case 'event_manager':
        return [
          { value: '4', label: '4 hours' },
          { value: '6', label: '6 hours' },
          { value: '8', label: '8 hours' },
          { value: '12', label: '12 hours' }
        ];
      case 'hotel_manager':
        return [
          { value: '24', label: '1 night' },
          { value: '48', label: '2 nights' },
          { value: '72', label: '3 nights' },
          { value: '168', label: '1 week' }
        ];
      default:
        return [
          { value: '1', label: '1 hour' },
          { value: '2', label: '2 hours' },
          { value: '4', label: '4 hours' },
          { value: '8', label: '8 hours' }
        ];
    }
  };

  const getTimeSlots = () => {
    return [
      '09:00', '10:00', '11:00', '12:00',
      '13:00', '14:00', '15:00', '16:00',
      '17:00', '18:00', '19:00', '20:00'
    ];
  };

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (!provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Provider Not Found</h1>
          <p className="text-gray-600 mb-8">Unable to load provider information for booking.</p>
          <button
            onClick={() => navigate('/providers')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Providers
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto text-center">
          <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Booking Submitted!</h1>
          <p className="text-gray-600 mb-6">
            Your booking request has been sent to the provider. They will respond within 24 hours.
          </p>
          <div className="animate-pulse text-orange-600">
            Redirecting to your dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Provider Details
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-orange-500 text-white p-6">
            <h1 className="text-3xl font-bold mb-2">Book {getServiceTypeLabel()}</h1>
            <p className="text-orange-100">
              Complete the form below to request a booking with{' '}
              <span className="font-semibold">
                {provider.business_name || provider.organization_name || provider.hotel_name || provider.name}
              </span>
            </p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Booking Form */}
              <div className="lg:col-span-2">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Service Details */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Details</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <CalendarDaysIcon className="w-4 h-4 inline mr-1" />
                          Service Date
                        </label>
                        <input
                          type="date"
                          required
                          min={getMinDate()}
                          value={bookingData.service_date}
                          onChange={(e) => handleInputChange('service_date', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <ClockIcon className="w-4 h-4 inline mr-1" />
                          Preferred Time
                        </label>
                        <select
                          required
                          value={bookingData.service_time}
                          onChange={(e) => handleInputChange('service_time', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          <option value="">Select time</option>
                          {getTimeSlots().map(time => (
                            <option key={time} value={time}>{time}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Duration
                        </label>
                        <select
                          required
                          value={bookingData.duration}
                          onChange={(e) => handleInputChange('duration', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          {getDurationOptions().map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <UserGroupIcon className="w-4 h-4 inline mr-1" />
                          Group Size
                        </label>
                        <select
                          required
                          value={bookingData.group_size}
                          onChange={(e) => handleInputChange('group_size', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(size => (
                            <option key={size} value={size}>
                              {size} {size === 1 ? 'person' : 'people'}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPinIcon className="w-4 h-4 inline mr-1" />
                        Location/Meeting Point
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter the location or meeting point"
                        value={bookingData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={bookingData.contact_email}
                          onChange={(e) => handleInputChange('contact_email', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          value={bookingData.contact_number}
                          onChange={(e) => handleInputChange('contact_number', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Additional Information */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h3>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Special Requests or Requirements
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Any special requests, dietary requirements, accessibility needs, etc."
                        value={bookingData.special_requests}
                        onChange={(e) => handleInputChange('special_requests', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>

                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Information
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Any other information you'd like to share with the provider"
                        value={bookingData.additional_info}
                        onChange={(e) => handleInputChange('additional_info', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Error Display */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <ExclamationTriangleIcon className="w-5 h-5 text-red-500 mr-2" />
                        <div className="text-red-700 text-sm">{error}</div>
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                      {loading ? 'Submitting...' : 'Submit Booking Request'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Booking Summary */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
                  
                  <div className="space-y-4">
                    {/* Provider Info */}
                    <div className="flex items-center space-x-3">
                      <img
                        src={provider.profile_picture || '/api/placeholder/60/60'}
                        alt={provider.name}
                        className="w-12 h-12 rounded-full object-cover"
                        onError={(e) => {
                          e.target.src = '/api/placeholder/60/60';
                        }}
                      />
                      <div>
                        <div className="font-medium text-gray-900">
                          {provider.business_name || provider.organization_name || provider.hotel_name || provider.name}
                        </div>
                        <div className="text-sm text-gray-600">{provider.category}</div>
                      </div>
                    </div>

                    {/* Service Details */}
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Date:</span>
                        <span className="font-medium">
                          {bookingData.service_date || 'Not selected'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-medium">
                          {bookingData.service_time || 'Not selected'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">
                          {getDurationOptions().find(opt => opt.value === bookingData.duration)?.label || 'Not selected'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Group Size:</span>
                        <span className="font-medium">
                          {bookingData.group_size} {bookingData.group_size === '1' ? 'person' : 'people'}
                        </span>
                      </div>
                    </div>

                    {/* Cost Estimate */}
                    {provider.hourly_rate && (
                      <div className="border-t pt-4">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">Rate:</span>
                          <span>${provider.hourly_rate}/hour</span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">Duration:</span>
                          <span>{bookingData.duration} hours</span>
                        </div>
                        <div className="flex justify-between font-semibold text-lg border-t pt-2">
                          <span>Estimated Total:</span>
                          <span className="text-orange-600">${estimatedCost.toFixed(2)}</span>
                        </div>
                      </div>
                    )}

                    {/* Note */}
                    <div className="bg-yellow-50 rounded-lg p-3 mt-4">
                      <p className="text-xs text-yellow-800">
                        <strong>Note:</strong> This is a booking request. The provider will confirm availability and final pricing.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;