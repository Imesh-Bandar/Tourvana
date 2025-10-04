import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  MapPinIcon,
  StarIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  CheckBadgeIcon,
  ShoppingCartIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { searchAPI, foodBookingAPI, eventBookingAPI, hotelBookingAPI, tourGuideBookingAPI } from '../../services/api';

const ProviderProfilePage = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    quantity: 1,
    service_date: '',
    service_time: '',
    special_requests: '',
    delivery_address: '',
    contact_phone: '',
    guest_count: 1,
    check_in_date: '',
    check_out_date: ''
  });

  useEffect(() => {
    fetchProviderProfile();
  }, [providerId]);

  const fetchProviderProfile = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getProviderProfile(providerId);

      if (response.success) {
        setProvider(response.data.provider);
        setServices(response.data.services || []);
      }
    } catch (error) {
      console.error('Error fetching provider profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookService = (service) => {
    if (!user) {
      navigate('/signin');
      return;
    }

    if (user.role !== 'tourist') {
      alert('Only tourists can book services');
      return;
    }

    setSelectedService(service);
    setBookingForm({
      quantity: 1,
      service_date: '',
      service_time: '',
      special_requests: '',
      delivery_address: '',
      contact_phone: user.phone_number || '',
      guest_count: 1,
      check_in_date: '',
      check_out_date: ''
    });
    setShowBookingModal(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    
    try {
      setBookingLoading(true);
      let response;

      // Prepare booking data based on provider type
      const baseBookingData = {
        provider_id: providerId,
        service_id: selectedService.id,
        service_name: selectedService.name,
        quantity: bookingForm.quantity,
        unit_price: selectedService.price,
        total_amount: selectedService.price * bookingForm.quantity,
        special_requests: bookingForm.special_requests,
        contact_phone: bookingForm.contact_phone
      };

      let bookingData = { ...baseBookingData };

      switch (provider.role) {
        case 'tour_guide':
          bookingData = {
            tour_guide_id: providerId,
            destination: selectedService.name,
            tour_date: bookingForm.service_date,
            number_of_people: bookingForm.guest_count,
            contact_name: user.name,
            contact_email: user.email,
            contact_phone: bookingForm.contact_phone,
            special_requests: bookingForm.special_requests,
            language_preference: 'English',
            booking_type: 'custom'
          };
          response = await tourGuideBookingAPI.createBooking(bookingData);
          break;
        case 'food_provider':
          bookingData = {
            provider_id: providerId,
            items: [{
              menu_item_id: selectedService.id,
              quantity: bookingForm.quantity,
              special_instructions: bookingForm.special_requests
            }],
            service_type: 'delivery',
            delivery_address: bookingForm.delivery_address,
            delivery_time: bookingForm.service_time,
            contact_name: user.name,
            contact_email: user.email,
            contact_phone: bookingForm.contact_phone,
            special_requests: bookingForm.special_requests,
            booking_date: new Date().toISOString().split('T')[0]
          };
          response = await foodBookingAPI.createBooking(bookingData);
          break;
        case 'event_manager':
          bookingData = {
            event_id: selectedService.id,
            number_of_tickets: bookingForm.quantity,
            contact_name: user.name,
            contact_email: user.email,
            contact_phone: bookingForm.contact_phone,
            special_requests: bookingForm.special_requests,
            ticket_type: 'standard'
          };
          response = await eventBookingAPI.createBooking(bookingData);
          break;
        case 'hotel_manager':
          bookingData = {
            hotel_manager_id: providerId,
            booking_type: 'room',
            rooms: [{
              room_id: selectedService.id,
              quantity: 1
            }],
            check_in_date: bookingForm.check_in_date,
            check_out_date: bookingForm.check_out_date,
            number_of_guests: bookingForm.guest_count,
            number_of_adults: bookingForm.guest_count,
            number_of_children: 0,
            primary_guest: {
              name: user.name,
              email: user.email,
              phone: bookingForm.contact_phone
            },
            special_requests: bookingForm.special_requests
          };
          response = await hotelBookingAPI.createBooking(bookingData);
          break;
        default:
          throw new Error('Unsupported provider type');
      }

      if (response.success) {
        alert('Booking successful! Check your dashboard for details.');
        setShowBookingModal(false);
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert(error.message || 'Failed to create booking');
    } finally {
      setBookingLoading(false);
    }
  };

  const getServiceIcon = (type) => {
    const icons = {
      food: '🍔',
      event: '🎉',
      hotel: '🏨',
      tour: '🗺️'
    };
    return icons[type] || '📦';
  };

  const getServiceBadgeColor = (type) => {
    const colors = {
      food: 'bg-orange-100 text-orange-700',
      event: 'bg-purple-100 text-purple-700',
      hotel: 'bg-blue-100 text-blue-700',
      tour: 'bg-green-100 text-green-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getRoleLabel = (role) => {
    const labels = {
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager'
    };
    return labels[role] || role;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Provider not found</h2>
          <button
            onClick={() => navigate('/')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Provider Header */}
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-6">
            {/* Profile Picture */}
            <div className="flex-shrink-0">
              {provider.profile_picture ? (
                <img
                  src={provider.profile_picture}
                  alt={provider.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-lg">
                  <span className="text-4xl text-orange-600 font-bold">
                    {provider.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            {/* Provider Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">
                  {provider.business_name || provider.hotel_name || provider.organization_name || provider.name}
                </h1>
                {provider.is_verified && (
                  <CheckBadgeIcon className="w-8 h-8 text-blue-300" />
                )}
              </div>

              <p className="text-xl opacity-90 mb-4">
                {getRoleLabel(provider.role)}
              </p>

              <div className="flex flex-wrap gap-4 text-sm">
                {provider.email && (
                  <div className="flex items-center gap-2">
                    <EnvelopeIcon className="w-5 h-5" />
                    <span>{provider.email}</span>
                  </div>
                )}

                {provider.phone && (
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="w-5 h-5" />
                    <span>{provider.phone}</span>
                  </div>
                )}

                {(provider.location || provider.delivery_areas) && (
                  <div className="flex items-center gap-2">
                    <MapPinIcon className="w-5 h-5" />
                    <span>{provider.location || provider.delivery_areas?.join(', ') || 'Location N/A'}</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <StarIcon className="w-5 h-5 fill-yellow-300 text-yellow-300" />
                  <span className="font-semibold">{provider.rating?.toFixed(1) || '4.5'} Rating</span>
                </div>

                {provider.member_since && (
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="w-5 h-5" />
                    <span>Member since {new Date(provider.member_since).getFullYear()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Provider Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* About Section */}
        {(provider.description || provider.bio) && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
            <p className="text-gray-700 leading-relaxed">
              {provider.description || provider.bio}
            </p>
          </div>
        )}

        {/* Additional Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {provider.cuisine_type && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Cuisine Type</h3>
              <p className="text-gray-700 capitalize">{provider.cuisine_type}</p>
            </div>
          )}

          {provider.experience_years && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Experience</h3>
              <p className="text-gray-700">{provider.experience_years} years</p>
            </div>
          )}

          {provider.languages && provider.languages.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Languages</h3>
              <p className="text-gray-700">{provider.languages.join(', ')}</p>
            </div>
          )}

          {provider.specializations && provider.specializations.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Specializations</h3>
              <p className="text-gray-700">{provider.specializations.join(', ')}</p>
            </div>
          )}

          {provider.total_rooms && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Rooms</h3>
              <p className="text-gray-700">{provider.total_rooms}</p>
            </div>
          )}

          {provider.hourly_rate && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Hourly Rate</h3>
              <p className="text-gray-700 text-2xl font-bold text-orange-600">${provider.hourly_rate}</p>
            </div>
          )}
        </div>

        {/* Services */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Services & Offerings</h2>
            <span className="text-gray-600">{services.length} items</span>
          </div>

          {services.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No services available at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="h-40 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
                    <span className="text-5xl">{getServiceIcon(service.service_type)}</span>
                  </div>

                  <div className="p-4">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold mb-2 ${getServiceBadgeColor(service.service_type)}`}>
                      {service.service_type.charAt(0).toUpperCase() + service.service_type.slice(1)}
                    </span>

                    <h3 className="font-semibold text-lg text-gray-900 mb-2">
                      {service.name}
                    </h3>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {service.description}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xl font-bold text-orange-600">
                        ${service.price?.toFixed(2) || '0.00'}
                      </span>
                      {service.availability !== undefined && (
                        <span className={`text-xs px-2 py-1 rounded-full ${service.availability ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {service.availability ? 'Available' : 'Unavailable'}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleBookService(service)}
                      disabled={service.availability === false}
                      className={`w-full px-4 py-2 rounded-lg font-semibold transition-colors ${service.availability === false
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-orange-500 text-white hover:bg-orange-600'
                        }`}
                    >
                      {service.availability === false ? 'Unavailable' : 'Book Now'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Book Service</h2>
                <button
                  onClick={() => {
                    setShowBookingModal(false);
                    setSelectedService(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Service Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-pink-500 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">{getServiceIcon(selectedService.service_type)}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{selectedService.name}</h3>
                    <p className="text-gray-600">{provider.name}</p>
                    <p className="text-orange-600 font-bold text-xl">${selectedService.price?.toFixed(2)}</p>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <form onSubmit={handleSubmitBooking} className="space-y-4">
                {/* Basic Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity/Guests
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      min="1"
                      value={bookingForm.quantity}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      name="contact_phone"
                      value={bookingForm.contact_phone}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      required
                    />
                  </div>
                </div>

                {/* Provider-specific fields */}
                {provider.role === 'food_provider' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Delivery Address
                    </label>
                    <textarea
                      name="delivery_address"
                      value={bookingForm.delivery_address}
                      onChange={handleFormChange}
                      rows="2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      placeholder="Enter your delivery address"
                      required
                    />
                  </div>
                )}

                {provider.role === 'hotel_manager' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Check-in Date
                      </label>
                      <input
                        type="date"
                        name="check_in_date"
                        value={bookingForm.check_in_date}
                        onChange={handleFormChange}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Check-out Date
                      </label>
                      <input
                        type="date"
                        name="check_out_date"
                        value={bookingForm.check_out_date}
                        onChange={handleFormChange}
                        min={bookingForm.check_in_date || new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        required
                      />
                    </div>
                  </div>
                )}

                {(provider.role === 'tour_guide' || provider.role === 'event_manager') && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Service Date
                      </label>
                      <input
                        type="date"
                        name="service_date"
                        value={bookingForm.service_date}
                        onChange={handleFormChange}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Preferred Time
                      </label>
                      <input
                        type="time"
                        name="service_time"
                        value={bookingForm.service_time}
                        onChange={handleFormChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                  </div>
                )}

                {(provider.role === 'tour_guide' || provider.role === 'hotel_manager' || provider.role === 'event_manager') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number of Guests
                    </label>
                    <input
                      type="number"
                      name="guest_count"
                      min="1"
                      value={bookingForm.guest_count}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    name="special_requests"
                    value={bookingForm.special_requests}
                    onChange={handleFormChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="Any special requests or notes..."
                  />
                </div>

                {/* Total Amount */}
                <div className="bg-orange-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total Amount:</span>
                    <span className="text-2xl font-bold text-orange-600">
                      ${(selectedService.price * bookingForm.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingModal(false);
                      setSelectedService(null);
                    }}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderProfilePage;
