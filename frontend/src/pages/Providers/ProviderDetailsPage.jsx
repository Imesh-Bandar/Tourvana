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
  const [activeServiceTab, setActiveServiceTab] = useState('all');

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);

      const response = await searchAPI.getProviderProfile(id);

      if (response.success) {
        const providerData = response.data.provider;
        setProvider(providerData);
        
        // Fetch services based on provider type
        await fetchProviderServices(providerData);
      }
    } catch (err) {
      console.error('Error fetching provider details:', err);
      setError('Failed to load provider details');
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  const fetchProviderServices = async (providerData) => {
    try {
      let fetchedServices = [];
      
      switch (providerData.primary_role) {
        case 'food_provider':
          // Fetch menu items and packages
          const [menuResponse, packageResponse] = await Promise.all([
            searchAPI.getProviderItems(id, { type: 'menu' }).catch(() => ({ success: false, data: [] })),
            searchAPI.getProviderItems(id, { type: 'package' }).catch(() => ({ success: false, data: [] }))
          ]);
          
          if (menuResponse.success && menuResponse.data) {
            const menuItems = (menuResponse.data.items || menuResponse.data || []).map(item => ({
              ...item,
              service_type: 'Menu Item',
              service_category: 'menu',
              name: item.name,
              price: item.price,
              availability: item.is_available
            }));
            fetchedServices = [...fetchedServices, ...menuItems];
          }
          
          if (packageResponse.success && packageResponse.data) {
            const packages = (packageResponse.data.items || packageResponse.data || []).map(pkg => ({
              ...pkg,
              service_type: 'Food Package',
              service_category: 'package',
              name: pkg.name,
              price: pkg.price,
              availability: pkg.is_available
            }));
            fetchedServices = [...fetchedServices, ...packages];
          }
          break;

        case 'event_manager':
          // Fetch events and tickets
          const eventsResponse = await searchAPI.getProviderItems(id, { type: 'event' }).catch(() => ({ success: false, data: [] }));
          
          if (eventsResponse.success && eventsResponse.data) {
            const events = (eventsResponse.data.items || eventsResponse.data || []).map(event => ({
              ...event,
              service_type: 'Event',
              service_category: 'event',
              name: event.title || event.name,
              price: event.ticket_price || event.price,
              availability: event.is_active
            }));
            fetchedServices = events;
          }
          break;

        case 'hotel_manager':
          // Fetch rooms and packages
          const [roomsResponse, hotelPackageResponse] = await Promise.all([
            searchAPI.getProviderItems(id, { type: 'room' }).catch(() => ({ success: false, data: [] })),
            searchAPI.getProviderItems(id, { type: 'package' }).catch(() => ({ success: false, data: [] }))
          ]);
          
          if (roomsResponse.success && roomsResponse.data) {
            const rooms = (roomsResponse.data.items || roomsResponse.data || []).map(room => ({
              ...room,
              service_type: 'Room',
              service_category: 'room',
              name: room.room_type || room.name,
              price: room.price_per_night || room.price,
              availability: room.is_available
            }));
            fetchedServices = [...fetchedServices, ...rooms];
          }
          
          if (hotelPackageResponse.success && hotelPackageResponse.data) {
            const packages = (hotelPackageResponse.data.items || hotelPackageResponse.data || []).map(pkg => ({
              ...pkg,
              service_type: 'Hotel Package',
              service_category: 'package',
              name: pkg.name,
              price: pkg.price,
              availability: pkg.is_available
            }));
            fetchedServices = [...fetchedServices, ...packages];
          }
          break;

        case 'tour_guide':
          // Fetch tour packages
          const toursResponse = await searchAPI.getProviderItems(id, { type: 'tour' }).catch(() => ({ success: false, data: [] }));
          
          if (toursResponse.success && toursResponse.data) {
            const tours = (toursResponse.data.items || toursResponse.data || []).map(tour => ({
              ...tour,
              service_type: 'Tour Package',
              service_category: 'tour',
              name: tour.package_name || tour.name,
              price: tour.price,
              availability: tour.is_available
            }));
            fetchedServices = tours;
          }
          break;

        default:
          fetchedServices = [];
      }
      
      setServices(fetchedServices);
    } catch (error) {
      console.error('Error fetching provider services:', error);
      toast.error('Some services could not be loaded');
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

    navigate(`/booking/${id}`, { state: { provider } });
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
            
            {/* Service Tabs for providers with multiple service types */}
            {(provider.primary_role === 'food_provider' || provider.primary_role === 'hotel_manager') && (
              <div className="mb-6 border-b border-gray-200">
                <div className="flex space-x-8">
                  <button
                    onClick={() => setActiveServiceTab('all')}
                    className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeServiceTab === 'all'
                        ? 'border-orange-500 text-orange-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    All Services ({services.length})
                  </button>
                  {provider.primary_role === 'food_provider' && (
                    <>
                      <button
                        onClick={() => setActiveServiceTab('menu')}
                        className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                          activeServiceTab === 'menu'
                            ? 'border-orange-500 text-orange-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Menu Items ({services.filter(s => s.service_category === 'menu').length})
                      </button>
                      <button
                        onClick={() => setActiveServiceTab('package')}
                        className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                          activeServiceTab === 'package'
                            ? 'border-orange-500 text-orange-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Food Packages ({services.filter(s => s.service_category === 'package').length})
                      </button>
                    </>
                  )}
                  {provider.primary_role === 'hotel_manager' && (
                    <>
                      <button
                        onClick={() => setActiveServiceTab('room')}
                        className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                          activeServiceTab === 'room'
                            ? 'border-orange-500 text-orange-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Rooms ({services.filter(s => s.service_category === 'room').length})
                      </button>
                      <button
                        onClick={() => setActiveServiceTab('package')}
                        className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                          activeServiceTab === 'package'
                            ? 'border-orange-500 text-orange-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        Hotel Packages ({services.filter(s => s.service_category === 'package').length})
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Services Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services
                .filter(service => activeServiceTab === 'all' || service.service_category === activeServiceTab)
                .map((service, index) => (
                  <div key={service._id || service.id || index} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                    <div className="mb-3">
                      <span className="inline-block px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded-full mb-2">
                        {service.service_type}
                      </span>
                      <h3 className="font-semibold text-lg text-gray-900">{service.name}</h3>
                    </div>
                    
                    {service.description && (
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{service.description}</p>
                    )}

                    {/* Additional service details based on type */}
                    {service.service_category === 'room' && service.capacity && (
                      <p className="text-sm text-gray-500 mb-2">
                        <UserGroupIcon className="w-4 h-4 inline mr-1" />
                        Capacity: {service.capacity} guests
                      </p>
                    )}

                    {service.service_category === 'tour' && service.duration && (
                      <p className="text-sm text-gray-500 mb-2">
                        <ClockIcon className="w-4 h-4 inline mr-1" />
                        Duration: {service.duration} days
                      </p>
                    )}

                    {service.service_category === 'event' && service.event_date && (
                      <p className="text-sm text-gray-500 mb-2">
                        <CalendarIcon className="w-4 h-4 inline mr-1" />
                        Date: {new Date(service.event_date).toLocaleDateString()}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                      <span className="text-xl font-bold text-orange-600">
                        ${typeof service.price === 'object' && service.price?.$numberDecimal 
                          ? parseFloat(service.price.$numberDecimal).toFixed(2)
                          : (service.price?.toFixed(2) || '0.00')}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        service.availability || service.is_available
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {service.availability || service.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                ))}
            </div>

            {/* No services message */}
            {services.filter(service => activeServiceTab === 'all' || service.service_category === activeServiceTab).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No {activeServiceTab !== 'all' ? activeServiceTab : ''} services available at the moment.</p>
              </div>
            )}
          </div>
        )}

        {/* No services at all */}
        {services.length === 0 && !loading && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg">No services available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderDetailsPage;