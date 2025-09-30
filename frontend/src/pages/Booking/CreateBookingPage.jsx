import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  tourGuideBookingAPI,
  foodBookingAPI,
  eventBookingAPI,
  hotelBookingAPI,
  providerBookingAPI
} from '../../services/api';
import {
  CalendarDaysIcon,
  ClockIcon,
  UserGroupIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  DocumentTextIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

const CreateBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const provider = location.state?.provider;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    booking_date: '',
    start_time: '',
    end_time: '',
    number_of_people: 1,
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: '',
    location: '',
    special_requests: '',
    // Provider-specific fields
    tour_type: '',
    tour_location: '',
    languages_required: [],
    meal_type: '',
    cuisine_preference: [],
    dietary_restrictions: [],
    delivery_address: '',
    event_type: '',
    event_venue: '',
    event_theme: '',
    expected_guests: '',
    room_type: '',
    check_in_date: '',
    check_out_date: '',
    number_of_rooms: 1,
    room_preferences: []
  });

  if (!provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Provider Selected</h2>
          <p className="text-gray-600 mb-4">Please select a provider to make a booking.</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Providers
          </button>
        </div>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleMultiSelectChange = (name, value) => {
    setFormData(prev => {
      const currentValues = prev[name] || [];
      if (currentValues.includes(value)) {
        return {
          ...prev,
          [name]: currentValues.filter(v => v !== value)
        };
      } else {
        return {
          ...prev,
          [name]: [...currentValues, value]
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Build service details based on provider type
      const serviceDetails = {};
      
      switch (provider.primary_role) {
        case 'tour_guide':
          serviceDetails.tour_type = formData.tour_type;
          serviceDetails.tour_location = formData.tour_location;
          serviceDetails.languages_required = formData.languages_required;
          break;
        case 'food_provider':
          serviceDetails.meal_type = formData.meal_type;
          serviceDetails.cuisine_preference = formData.cuisine_preference;
          serviceDetails.dietary_restrictions = formData.dietary_restrictions;
          serviceDetails.delivery_address = formData.delivery_address;
          break;
        case 'event_manager':
          serviceDetails.event_type = formData.event_type;
          serviceDetails.event_venue = formData.event_venue;
          serviceDetails.event_theme = formData.event_theme;
          serviceDetails.expected_guests = parseInt(formData.expected_guests) || 0;
          break;
        case 'hotel_manager':
          serviceDetails.room_type = formData.room_type;
          serviceDetails.check_in_date = formData.check_in_date;
          serviceDetails.check_out_date = formData.check_out_date;
          serviceDetails.number_of_rooms = parseInt(formData.number_of_rooms) || 1;
          serviceDetails.room_preferences = formData.room_preferences;
          break;
      }

      // Calculate duration in hours
      let duration = 2; // Default 2 hours
      if (formData.start_time && formData.end_time) {
        const startTime = new Date(`1970-01-01T${formData.start_time}:00`);
        const endTime = new Date(`1970-01-01T${formData.end_time}:00`);
        duration = (endTime - startTime) / (1000 * 60 * 60);
        if (duration <= 0) duration = 2; // Fallback to 2 hours if invalid
      }

      // Calculate total cost
      const hourlyRate = provider.roles?.[provider.primary_role]?.hourly_rate || 50;
      const totalCost = hourlyRate * duration;

      let response;
      
      // Use the appropriate API based on provider type
      switch (provider.primary_role) {
        case 'tour_guide':
          const tourBookingData = {
            tour_guide_id: provider._id || provider.id,
            tour_type: serviceDetails.tour_type || 'General Tour',
            destination: serviceDetails.tour_location || formData.location || 'To be confirmed',
            tour_date: formData.booking_date,
            number_of_travelers: parseInt(formData.number_of_people) || 1,
            total_amount: totalCost,
            traveler_names: [formData.contact_name],
            special_requests: formData.special_requests || '',
            preferred_language: serviceDetails.languages_required?.[0] || 'English',
            pickup_location: formData.location || 'To be confirmed',
            contact_number: formData.contact_phone,
            contact_email: formData.contact_email
          };
          response = await tourGuideBookingAPI.createBooking(tourBookingData);
          break;

        case 'food_provider':
          const foodBookingData = {
            provider_id: provider._id || provider.id,
            service_type: serviceDetails.meal_type || 'delivery',
            delivery_address: serviceDetails.delivery_address || formData.location,
            delivery_date: formData.booking_date,
            delivery_time: formData.start_time || '12:00',
            special_requests: formData.special_requests || '',
            contact_number: formData.contact_phone,
            contact_email: formData.contact_email,
            items: [] // This would be populated from a menu selection
          };
          response = await foodBookingAPI.createBooking(foodBookingData);
          break;

        case 'event_manager':
          const eventBookingData = {
            provider_id: provider._id || provider.id,
            event_type: serviceDetails.event_type || 'General Event',
            event_date: formData.booking_date,
            event_venue: serviceDetails.event_venue || formData.location,
            number_of_tickets: parseInt(formData.number_of_people) || 1,
            total_amount: totalCost,
            special_requests: formData.special_requests || '',
            contact_number: formData.contact_phone,
            contact_email: formData.contact_email,
            expected_guests: parseInt(serviceDetails.expected_guests) || parseInt(formData.number_of_people) || 1
          };
          response = await eventBookingAPI.createBooking(eventBookingData);
          break;

        case 'hotel_manager':
          const hotelBookingData = {
            provider_id: provider._id || provider.id,
            check_in_date: serviceDetails.check_in_date || formData.booking_date,
            check_out_date: serviceDetails.check_out_date,
            room_type: serviceDetails.room_type || 'standard',
            number_of_guests: parseInt(formData.number_of_people) || 1,
            number_of_rooms: parseInt(serviceDetails.number_of_rooms) || 1,
            total_amount: totalCost,
            special_requests: formData.special_requests || '',
            contact_number: formData.contact_phone,
            contact_email: formData.contact_email
          };
          response = await hotelBookingAPI.createBooking(hotelBookingData);
          break;

        default:
          // Fallback to generic provider booking API
          const genericBookingData = {
            provider_id: provider._id || provider.id,
            provider_type: provider.primary_role,
            service_date: formData.booking_date,
            service_time: formData.start_time || '09:00',
            duration: duration,
            group_size: parseInt(formData.number_of_people) || 1,
            total_cost: totalCost,
            contact_email: formData.contact_email,
            contact_number: formData.contact_phone,
            location: formData.location || 'To be confirmed',
            special_requests: formData.special_requests || '',
            additional_info: JSON.stringify(serviceDetails)
          };
          response = await providerBookingAPI.createBooking(genericBookingData);
          break;
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/tourist/dashboard');
      }, 2000);
    } catch (err) {
      console.error('Error creating booking:', err);
      setError(err.response?.data?.message || 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getProviderName = () => {
    switch (provider.primary_role) {
      case 'food_provider':
        return provider.roles?.food_provider?.business_name || provider.name;
      case 'event_manager':
        return provider.roles?.event_manager?.organization_name || provider.name;
      case 'hotel_manager':
        return provider.roles?.hotel_manager?.hotel_name || provider.name;
      default:
        return provider.name;
    }
  };

  const renderProviderSpecificFields = () => {
    switch (provider.primary_role) {
      case 'tour_guide':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tour Type
              </label>
              <input
                type="text"
                name="tour_type"
                value={formData.tour_type}
                onChange={handleInputChange}
                placeholder="e.g., City Tour, Hiking, Historical Sites"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tour Location
              </label>
              <input
                type="text"
                name="tour_location"
                value={formData.tour_location}
                onChange={handleInputChange}
                placeholder="Preferred location for the tour"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </>
        );

      case 'food_provider':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meal Type
              </label>
              <select
                name="meal_type"
                value={formData.meal_type}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Select meal type</option>
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="catering">Catering</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dietary Restrictions
              </label>
              <input
                type="text"
                name="dietary_restrictions"
                value={formData.dietary_restrictions.join(', ')}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  dietary_restrictions: e.target.value.split(',').map(item => item.trim())
                }))}
                placeholder="e.g., Vegetarian, Gluten-free, Halal"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Address
              </label>
              <textarea
                name="delivery_address"
                value={formData.delivery_address}
                onChange={handleInputChange}
                rows="2"
                placeholder="Enter delivery address"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              ></textarea>
            </div>
          </>
        );

      case 'event_manager':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Type
              </label>
              <input
                type="text"
                name="event_type"
                value={formData.event_type}
                onChange={handleInputChange}
                placeholder="e.g., Wedding, Corporate Event, Birthday"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Venue
              </label>
              <input
                type="text"
                name="event_venue"
                value={formData.event_venue}
                onChange={handleInputChange}
                placeholder="Venue location or name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Event Theme
              </label>
              <input
                type="text"
                name="event_theme"
                value={formData.event_theme}
                onChange={handleInputChange}
                placeholder="Theme or style preference"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Number of Guests
              </label>
              <input
                type="number"
                name="expected_guests"
                value={formData.expected_guests}
                onChange={handleInputChange}
                min="1"
                placeholder="Number of guests"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </>
        );

      case 'hotel_manager':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Type
              </label>
              <select
                name="room_type"
                value={formData.room_type}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Select room type</option>
                <option value="single">Single Room</option>
                <option value="double">Double Room</option>
                <option value="suite">Suite</option>
                <option value="deluxe">Deluxe Room</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Check-in Date
              </label>
              <input
                type="date"
                name="check_in_date"
                value={formData.check_in_date}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Check-out Date
              </label>
              <input
                type="date"
                name="check_out_date"
                value={formData.check_out_date}
                onChange={handleInputChange}
                min={formData.check_in_date || new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Rooms
              </label>
              <input
                type="number"
                name="number_of_rooms"
                value={formData.number_of_rooms}
                onChange={handleInputChange}
                min="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Submitted!</h2>
          <p className="text-gray-600 mb-4">
            Your booking request has been sent to the provider. You will be notified once they respond.
          </p>
          <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            <span>Back</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Booking</h1>
          <p className="text-gray-600">
            Book with <span className="font-semibold">{getProviderName()}</span>
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 space-y-6">
          {/* Contact Information */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="contact_name"
                  value={formData.contact_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Booking Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Booking Date *
                </label>
                <input
                  type="date"
                  name="booking_date"
                  value={formData.booking_date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of People *
                </label>
                <input
                  type="number"
                  name="number_of_people"
                  value={formData.number_of_people}
                  onChange={handleInputChange}
                  min="1"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              {provider.primary_role !== 'hotel_manager' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      name="start_time"
                      value={formData.start_time}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      name="end_time"
                      value={formData.end_time}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    />
                  </div>
                </>
              )}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Meeting point or address"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Provider-specific Fields */}
          {renderProviderSpecificFields() && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Additional Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderProviderSpecificFields()}
              </div>
            </div>
          )}

          {/* Special Requests */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Requests or Notes
            </label>
            <textarea
              name="special_requests"
              value={formData.special_requests}
              onChange={handleInputChange}
              rows="4"
              placeholder="Any special requirements or additional information..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            ></textarea>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Submitting...' : 'Submit Booking Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateBookingPage;