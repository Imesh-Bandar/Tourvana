import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { searchAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  ArrowLeftIcon,
  StarIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

const ProviderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);

      // Fetch provider details and services separately
      const [providerResponse, servicesResponse] = await Promise.allSettled([
        searchAPI.getProviderDetails(id),
        fetch(`/api/v1/providers/${id}/services?limit=20`)
      ]);

      // Handle provider details response
      if (providerResponse.status === 'fulfilled' && providerResponse.value.success) {
        setProvider(providerResponse.value.data);
      } else if (providerResponse.status === 'rejected') {
        console.error('Provider details API failed:', providerResponse.reason);
        // Try to fetch basic provider info from a different endpoint
        try {
          const fallbackResponse = await fetch(`/api/v1/users/${id}`);
          if (fallbackResponse.ok) {
            const fallbackData = await fallbackResponse.json();
            if (fallbackData.success) {
              setProvider(fallbackData.data);
            }
          }
        } catch (fallbackErr) {
          console.error('Fallback provider fetch failed:', fallbackErr);
        }
      }

      // Handle services response
      if (servicesResponse.status === 'fulfilled' && servicesResponse.value.ok) {
        const servicesData = await servicesResponse.value.json();
        if (servicesData.success) {
          setServices(servicesData.data.services || []);
        }
      } else if (servicesResponse.status === 'rejected') {
        console.error('Services API failed:', servicesResponse.reason);
        // Set empty services array if API fails
        setServices([]);
      }

      // If both APIs failed, show error
      if (providerResponse.status === 'rejected' && servicesResponse.status === 'rejected') {
        setError('Failed to load provider details');
        toast.error('Failed to load provider details');
      }

    } catch (err) {
      console.error('Error fetching provider details:', err);
      setError('Failed to load provider details');
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      toast.error('Please login to book services');
      navigate('/signin');
      return;
    }

    if (user.primary_role !== 'tourist') {
      toast.error('Only tourists can book services');
      return;
    }

    // Navigate to appropriate booking page based on provider type
    if (provider) {
      switch (provider.primary_role) {
        case 'food_provider':
          navigate('/booking/food-order', { state: { provider } });
          break;
        case 'event_manager':
          navigate('/booking/event-booking', { state: { provider } });
          break;
        case 'hotel_manager':
          navigate('/booking/hotel-booking', { state: { provider } });
          break;
        case 'tour_guide':
          navigate('/booking/tour-guide', { state: { provider } });
          break;
        default:
          navigate('/booking/create', { state: { provider } });
      }
    } else {
      navigate('/booking/create', { state: { providerId: id } });
    }
  };

  const handleBookService = (service) => {
    if (!user) {
      toast.error('Please login to book services');
      navigate('/signin');
      return;
    }

    if (user.primary_role !== 'tourist') {
      toast.error('Only tourists can book services');
      return;
    }

    // Navigate to appropriate booking page based on service type
    const bookingRoutes = {
      food_menu: '/booking/food-order',
      food_package: '/booking/food-order',
      event: '/booking/event-booking',
      hotel_room: '/booking/hotel-booking',
      tour_package: '/booking/tour-guide'
    };

    const route = bookingRoutes[service.service_type];
    if (route) {
      navigate(route, {
        state: {
          provider,
          service,
          preSelectedService: service
        }
      });
    } else {
      // Fallback to general booking
      navigate('/booking/create', {
        state: {
          provider,
          service,
          preSelectedService: service
        }
      });
    }
  };

  const getRoleDisplayName = (role) => {
    const roleNames = {
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager'
    };
    return roleNames[role] || role;
  };

  const getProviderSpecificInfo = () => {
    if (!provider) return null;

    switch (provider.primary_role) {
      case 'food_provider':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {provider.roles?.food_provider?.cuisine_types && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Cuisine Types</h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.food_provider.cuisine_types.map((cuisine, index) => (
                    <span key={index} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                      {cuisine}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {provider.roles?.food_provider?.delivery_areas && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Delivery Areas</h4>
                <p className="text-gray-700">{provider.roles.food_provider.delivery_areas.join(', ')}</p>
              </div>
            )}
          </div>
        );

      case 'tour_guide':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {provider.roles?.tour_guide?.specializations && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Specializations</h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.tour_guide.specializations.map((spec, index) => (
                    <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {provider.roles?.tour_guide?.languages_spoken && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Languages</h4>
                <p className="text-gray-700">{provider.roles.tour_guide.languages_spoken.join(', ')}</p>
              </div>
            )}
            {provider.roles?.tour_guide?.hourly_rate && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Hourly Rate</h4>
                <p className="text-2xl font-bold text-orange-600">${provider.roles.tour_guide.hourly_rate}</p>
              </div>
            )}
          </div>
        );

      case 'event_manager':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {provider.roles?.event_manager?.organization_name && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Organization</h4>
                <p className="text-gray-700">{provider.roles.event_manager.organization_name}</p>
              </div>
            )}
            {provider.roles?.event_manager?.event_types && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Event Types</h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.event_manager.event_types.map((type, index) => (
                    <span key={index} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {provider.roles?.hotel_manager?.hotel_name && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Hotel Name</h4>
                <p className="text-gray-700">{provider.roles.hotel_manager.hotel_name}</p>
              </div>
            )}
            {provider.roles?.hotel_manager?.star_rating && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Star Rating</h4>
                <div className="flex items-center">
                  {[...Array(provider.roles.hotel_manager.star_rating)].map((_, i) => (
                    <StarIcon key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
            )}
            {provider.roles?.hotel_manager?.amenities && (
              <div className="md:col-span-2">
                <h4 className="font-semibold text-gray-900 mb-2">Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.hotel_manager.amenities.map((amenity, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Provider not found</h2>
          <p className="text-gray-600 mb-4">{error}</p>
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            Back
          </button>
        </div>
      </div>

      {/* Provider Header */}
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-6">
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

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">{provider.name}</h1>
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                  {getRoleDisplayName(provider.primary_role)}
                </span>
              </div>

              <div className="flex items-center gap-4 text-sm opacity-90 mb-4">
                <div className="flex items-center">
                  <StarIcon className="w-4 h-4 mr-1 fill-yellow-300" />
                  <span>{provider.average_rating?.toFixed(1) || '4.5'} ({provider.total_reviews || 0} reviews)</span>
                </div>

                {provider.location && (
                  <div className="flex items-center">
                    <MapPinIcon className="w-4 h-4 mr-1" />
                    <span>{provider.location}</span>
                  </div>
                )}

                {provider.contact_number && (
                  <div className="flex items-center">
                    <PhoneIcon className="w-4 h-4 mr-1" />
                    <span>{provider.contact_number}</span>
                  </div>
                )}

                {provider.email && (
                  <div className="flex items-center">
                    <EnvelopeIcon className="w-4 h-4 mr-1" />
                    <span>{provider.email}</span>
                  </div>
                )}
              </div>

              <button
                onClick={handleBookNow}
                className="bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* About Section */}
        {provider.bio && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
            <p className="text-gray-700 leading-relaxed">{provider.bio}</p>
          </div>
        )}

        {/* Provider Specific Information */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Service Information</h2>
          {getProviderSpecificInfo()}
        </div>

        {/* Services */}
        {services.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Services & Offerings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <div key={service.id || index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg text-gray-900">{service.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs ${service.availability
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                      }`}>
                      {service.availability ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{service.description}</p>

                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xl font-bold text-orange-600">
                      ${service.price?.toFixed(2) || '0.00'}
                    </span>
                    {service.category && (
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {service.category}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleBookService(service)}
                      disabled={!service.availability}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${service.availability
                        ? 'bg-orange-500 text-white hover:bg-orange-600'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                      Book Now
                    </button>
                    <button
                      onClick={() => navigate(`/service/${service.id}`)}
                      className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderDetailsPage;