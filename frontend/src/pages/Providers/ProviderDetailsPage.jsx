import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { searchAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { getProviderImage, getProviderCoverImage, getCategoryGradient, getCategoryEmoji } from '../../utils/imageHelpers';
import {
  ArrowLeftIcon,
  StarIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  HeartIcon,
  ShareIcon,
  PhotoIcon,
  CheckBadgeIcon,
  EyeIcon,
  ShoppingCartIcon,
  BuildingStorefrontIcon,
  TicketIcon,
  BuildingOfficeIcon2Icon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const ProviderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [coverImage, setCoverImage] = useState(null);
  const [activeTab, setActiveTab] = useState('services'); // 'services', 'offers', 'reviews', 'gallery'
  
  // Provider-specific offerings
  const [menuItems, setMenuItems] = useState([]);
  const [mealPackages, setMealPackages] = useState([]);
  const [events, setEvents] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [trips, setTrips] = useState([]);
  const [tours, setTours] = useState([]);
  
  useEffect(() => {
    fetchProviderDetails();
    fetchProviderOfferings();
  }, [id]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);

      const response = await searchAPI.getProviderProfile(id);

      if (response.success) {
        setProvider(response.data.provider);
        setServices(response.data.services || []);

        // Set cover image - use gallery image if available, otherwise generate one
        const galleryImages = response.data.provider?.roles?.[response.data.provider.primary_role]?.gallery;
        if (galleryImages && galleryImages.length > 0) {
          setCoverImage(galleryImages[0]);
        } else {
          // Generate a high-quality cover image based on provider type
          const coverImageUrl = getProviderCoverImage(
            response.data.provider.primary_role,
            response.data.provider.name,
            1920, // width
            1080  // height
          );
          setCoverImage(coverImageUrl);
        }
      }
    } catch (err) {
      console.error('Error fetching provider details:', err);
      setError('Failed to load provider details');
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  const fetchProviderOfferings = async () => {
    if (!id) return;
    
    try {
      // Fetch based on provider type
      // Get provider info first
      const providerResponse = await searchAPI.getProviderProfile(id);
      const providerRole = providerResponse.data?.provider?.primary_role;

      switch (providerRole) {
        case 'food_provider':
          // Fetch menu items
          try {
            const menuResponse = await api.get(`/public/food/items?provider_id=${id}`);
            if (menuResponse.success) {
              setMenuItems(menuResponse.data || []);
            }
          } catch (error) {
            console.error('Error fetching menu items:', error);
          }
          
          // Fetch food packages
          try {
            const packagesResponse = await api.get(`/public/food/packages?provider_id=${id}`);
            if (packagesResponse.success) {
              setMealPackages(packagesResponse.data.packages || []);
            }
          } catch (error) {
            console.error('Error fetching food packages:', error);
          }
          break;

        case 'event_manager':
          // Fetch events
          try {
            const eventsResponse = await api.get(`/Event-Manager/public?manager_id=${id}`);
            if (eventsResponse.success) {
              setEvents(eventsResponse.data.events || []);
            }
          } catch (error) {
            console.error('Error fetching events:', error);
          }
          break;

        case 'hotel_manager':
          // Fetch rooms
          try {
            const roomsResponse = await api.get(`/public/hotels/rooms?manager_id=${id}`);
            if (roomsResponse.success) {
              setRooms(roomsResponse.data.rooms || roomsResponse.data || []);
            }
          } catch (error) {
            console.error('Error fetching rooms:', error);
          }
          break;

        case 'tour_guide':
          // Fetch trip packages
          try {
            const tripsResponse = await api.get(`/trip-packages/public`);
            if (tripsResponse.success && tripsResponse.data?.packages) {
              const guidePacks = tripsResponse.data.packages.filter(
                pkg => pkg.tour_guide_id?._id === id || pkg.tour_guide_id === id
              );
              setTrips(guidePacks);
            }
          } catch (error) {
            console.error('Error fetching trips:', error);
          }
          break;
      }
    } catch (err) {
      console.error('Error fetching provider offerings:', err);
    }
  };

  const handleBookService = (service, serviceType) => {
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
    switch (serviceType) {
      case 'menu_item':
      case 'meal_package':
        // Add to cart for food items
        navigate('/browse/food');
        break;
      case 'event':
        navigate(`/events/${service._id}`);
        break;
      case 'room':
        navigate('/browse/hotels');
        break;
      case 'trip':
      case 'tour':
        navigate('/browse/tours');
        break;
      default:
        navigate(`/booking/${id}`, { state: { provider, service } });
    }
  };

  const handleViewService = (service, serviceType) => {
    // Navigate to service detail pages
    switch (serviceType) {
      case 'menu_item':
        navigate(`/item/${service._id}`);
        break;
      case 'meal_package':
        navigate(`/package/${service._id}`);
        break;
      case 'event':
        navigate(`/events/${service._id}`);
        break;
      case 'room':
        navigate(`/hotel/${service._id}`);
        break;
      case 'trip':
      case 'tour':
        navigate(`/package/tour_guide/${service._id}`);
        break;
      default:
        toast.info('Service details coming soon');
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

    // Navigate to provider-specific booking page
    const bookingRoutes = {
      food_provider: '/browse/food',
      event_manager: '/browse/events',
      hotel_manager: '/browse/hotels',
      tour_guide: '/browse/tours'
    };

    const route = bookingRoutes[provider.primary_role];
    if (route) {
      navigate(route);
    } else {
      navigate(`/booking/${id}`, { state: { provider } });
    }
  };

  const handleFavorite = () => {
    if (!user) {
      toast.error('Please login to add to favorites');
      navigate('/signin');
      return;
    }
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${provider.name} - ${getRoleDisplayName(provider.primary_role)}`,
          text: `Check out ${provider.name} on Tourvana!`,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.food_provider?.cuisine_types && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <BuildingStorefrontIcon className="w-5 h-5 text-orange-500" />
                  Cuisine Types
                </h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.food_provider.cuisine_types.map((cuisine, index) => (
                    <span key={index} className="px-4 py-2 bg-gradient-to-r from-orange-100 to-orange-200 text-orange-700 rounded-lg text-sm font-medium border border-orange-300 shadow-sm">
                      {cuisine}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {provider.roles?.food_provider?.delivery_areas && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPinIcon className="w-5 h-5 text-orange-500" />
                  Delivery Areas
                </h4>
                <p className="text-gray-700">{provider.roles.food_provider.delivery_areas.join(', ')}</p>
              </div>
            )}
          </div>
        );

      case 'tour_guide':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.tour_guide?.specializations && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <GlobeAltIcon className="w-5 h-5 text-green-500" />
                  Specializations
                </h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.tour_guide.specializations.map((spec, index) => (
                    <span key={index} className="px-4 py-2 bg-gradient-to-r from-green-100 to-green-200 text-green-700 rounded-lg text-sm font-medium border border-green-300 shadow-sm">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {provider.roles?.tour_guide?.languages_spoken && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Languages</h4>
                <p className="text-gray-700">{provider.roles.tour_guide.languages_spoken.join(', ')}</p>
              </div>
            )}
            {provider.roles?.tour_guide?.hourly_rate && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <CurrencyDollarIcon className="w-5 h-5 text-green-500" />
                  Hourly Rate
                </h4>
                <p className="text-3xl font-bold text-green-600">${provider.roles.tour_guide.hourly_rate}</p>
              </div>
            )}
          </div>
        );

      case 'event_manager':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.event_manager?.organization_name && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <BuildingOfficeIcon2Icon className="w-5 h-5 text-purple-500" />
                  Organization
                </h4>
                <p className="text-gray-700 text-lg">{provider.roles.event_manager.organization_name}</p>
              </div>
            )}
            {provider.roles?.event_manager?.event_types && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <TicketIcon className="w-5 h-5 text-purple-500" />
                  Event Types
                </h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.event_manager.event_types.map((type, index) => (
                    <span key={index} className="px-4 py-2 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-700 rounded-lg text-sm font-medium border border-purple-300 shadow-sm">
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {provider.roles?.hotel_manager?.hotel_name && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <BuildingOfficeIcon2Icon className="w-5 h-5 text-blue-500" />
                  Hotel Name
                </h4>
                <p className="text-gray-700 text-lg">{provider.roles.hotel_manager.hotel_name}</p>
              </div>
            )}
            {provider.roles?.hotel_manager?.star_rating && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Star Rating</h4>
                <div className="flex items-center gap-1">
                  {[...Array(provider.roles.hotel_manager.star_rating)].map((_, i) => (
                    <StarIcon key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
            )}
            {provider.roles?.hotel_manager?.amenities && (
              <div className="md:col-span-2">
                <h4 className="font-semibold text-gray-900 mb-3">Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {provider.roles.hotel_manager.amenities.map((amenity, index) => (
                    <span key={index} className="px-4 py-2 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 rounded-lg text-sm font-medium border border-blue-300 shadow-sm">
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

  const renderServicesAndOffers = () => {
    if (!provider) return null;

    switch (provider.primary_role) {
      case 'food_provider':
        return (
          <div className="space-y-8">
            {/* Menu Items */}
            {menuItems.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <BuildingStorefrontIcon className="w-6 h-6 text-orange-500" />
                    Menu Items ({menuItems.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {menuItems.map((item, index) => (
                    <ServiceCard
                      key={item._id || index}
                      service={item}
                      serviceType="menu_item"
                      onBook={() => handleBookService(item, 'menu_item')}
                      onView={() => handleViewService(item, 'menu_item')}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Meal Packages */}
            {mealPackages.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <ShoppingCartIcon className="w-6 h-6 text-orange-500" />
                    Meal Packages ({mealPackages.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mealPackages.map((pkg, index) => (
                    <ServiceCard
                      key={pkg._id || index}
                      service={pkg}
                      serviceType="meal_package"
                      onBook={() => handleBookService(pkg, 'meal_package')}
                      onView={() => handleViewService(pkg, 'meal_package')}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'event_manager':
        return (
          <div className="space-y-8">
            {/* Events */}
            {events.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <CalendarIcon className="w-6 h-6 text-purple-500" />
                    Events ({events.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {events.map((event, index) => (
                    <ServiceCard
                      key={event._id || index}
                      service={event}
                      serviceType="event"
                      onBook={() => handleBookService(event, 'event')}
                      onView={() => handleViewService(event, 'event')}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="space-y-8">
            {/* Rooms */}
            {rooms.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <BuildingOfficeIcon2Icon className="w-6 h-6 text-blue-500" />
                    Rooms ({rooms.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rooms.map((room, index) => (
                    <ServiceCard
                      key={room._id || index}
                      service={room}
                      serviceType="room"
                      onBook={() => handleBookService(room, 'room')}
                      onView={() => handleViewService(room, 'room')}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'tour_guide':
        return (
          <div className="space-y-8">
            {/* Trip Packages */}
            {trips.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <GlobeAltIcon className="w-6 h-6 text-green-500" />
                    Trip Packages ({trips.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {trips.map((trip, index) => (
                    <ServiceCard
                      key={trip._id || index}
                      service={trip}
                      serviceType="trip"
                      onBook={() => handleBookService(trip, 'trip')}
                      onView={() => handleViewService(trip, 'trip')}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <p className="text-gray-500">No services available</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading provider details...</p>
        </div>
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
      {/* Cover Page Hero Section */}
      <div className="relative h-[70vh] min-h-[500px] overflow-hidden">
        {/* Cover Image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: coverImage ? `url(${coverImage})` : `url(${getProviderCoverImage(provider?.primary_role, provider?.name, 1920, 1080)})`
          }}
        >
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
        </div>

        {/* Navigation Header */}
        <div className="relative z-10 bg-black/20 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm px-4 py-2 rounded-lg"
              >
                <ArrowLeftIcon className="w-5 h-5 mr-2" />
                Back
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleShare}
                  className="p-2 text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm rounded-lg"
                >
                  <ShareIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={handleFavorite}
                  className="p-2 text-white hover:text-gray-200 transition-colors bg-black/30 backdrop-blur-sm rounded-lg"
                >
                  {isFavorited ? (
                    <HeartSolidIcon className="w-5 h-5 text-red-500" />
                  ) : (
                    <HeartIcon className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Provider Info Overlay */}
        <div className="relative z-10 h-full flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-12">
            <div className="flex flex-col lg:flex-row items-start lg:items-end gap-8">
              {/* Profile Picture */}
              <div className="flex-shrink-0">
                {provider.profile_picture ? (
                  <img
                    src={provider.profile_picture}
                    alt={provider.name}
                    className="w-32 h-32 lg:w-40 lg:h-40 rounded-full object-cover border-4 border-white shadow-2xl"
                  />
                ) : (
                  <div className="w-32 h-32 lg:w-40 lg:h-40 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-2xl">
                    <span className="text-4xl lg:text-5xl text-orange-600 font-bold">
                      {provider.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Provider Details */}
              <div className="flex-1 text-white">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <h1 className="text-4xl lg:text-5xl font-bold">{provider.name}</h1>
                      <span className="px-4 py-2 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm border border-white/30">
                        {getCategoryEmoji(provider.primary_role)} {getRoleDisplayName(provider.primary_role)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-sm lg:text-base mb-6">
                      <div className="flex items-center">
                        <StarIcon className="w-5 h-5 mr-2 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{provider.average_rating?.toFixed(1) || '4.5'}</span>
                        <span className="ml-1 opacity-80">({provider.total_reviews || 0} reviews)</span>
                      </div>

                      {provider.location && (
                        <div className="flex items-center">
                          <MapPinIcon className="w-5 h-5 mr-2" />
                          <span>{provider.location}</span>
                        </div>
                      )}

                      {provider.contact_number && (
                        <div className="flex items-center">
                          <PhoneIcon className="w-5 h-5 mr-2" />
                          <span>{provider.contact_number}</span>
                        </div>
                      )}

                      {provider.email && (
                        <div className="flex items-center">
                          <EnvelopeIcon className="w-5 h-5 mr-2" />
                          <span>{provider.email}</span>
                        </div>
                      )}
                    </div>

                    {/* Verification Badge */}
                    {provider.is_verified && (
                      <div className="flex items-center gap-2 mb-4">
                        <CheckBadgeIcon className="w-5 h-5 text-green-400" />
                        <span className="text-green-400 font-semibold">Verified Provider</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleBookNow}
                      className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 rounded-xl font-bold transition-all duration-200 transform hover:scale-105 shadow-2xl flex items-center justify-center gap-2"
                    >
                      <CalendarIcon className="w-5 h-5" />
                      Book Now
                    </button>
                    <button
                      onClick={() => document.getElementById('services-section')?.scrollIntoView({ behavior: 'smooth' })}
                      className="bg-white/20 hover:bg-white/30 text-white px-8 py-4 rounded-xl font-bold transition-all duration-200 backdrop-blur-sm border border-white/30 flex items-center justify-center gap-2"
                    >
                      <EyeIcon className="w-5 h-5" />
                      View Services
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* About Section */}
        {provider.bio && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <UserGroupIcon className="w-7 h-7 text-orange-500" />
              About {provider.name}
            </h2>
            <p className="text-gray-700 leading-relaxed text-lg">{provider.bio}</p>
          </div>
        )}

        {/* Provider Specific Information */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Service Information</h2>
          {getProviderSpecificInfo()}
        </div>

        {/* Services & Offers Section */}
        <div id="services-section" className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center gap-3 mb-8">
            <PhotoIcon className="w-8 h-8 text-orange-500" />
            <h2 className="text-3xl font-bold text-gray-900">Services & Offers</h2>
          </div>
          {renderServicesAndOffers()}
        </div>
      </div>
    </div>
  );
};

// Service Card Component
const ServiceCard = ({ service, serviceType, onBook, onView }) => {
  const getServiceName = () => {
    return service.name || service.package_name || service.title || service.room_type || 'Service';
  };

  const getServicePrice = () => {
    return service.price || service.total_price || service.price_per_person || service.price_per_night || service.ticket_price || 0;
  };

  const getServiceImage = () => {
    return service.image_url || service.images?.[0] || service.cover_image || 'https://via.placeholder.com/400x200?text=Service+Image';
  };

  return (
    <div className="group relative bg-white rounded-xl shadow-md overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
      {/* Service Image */}
      <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
        <img
          src={getServiceImage()}
          alt={getServiceName()}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x200?text=Service+Image';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
        
        {/* Price Badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
            ${getServicePrice().toFixed(2)}
          </span>
        </div>

        {/* Availability Badge */}
        {service.is_available !== undefined && (
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold shadow-lg ${
              service.is_available 
                ? 'bg-green-500 text-white' 
                : 'bg-red-500 text-white'
            }`}>
              {service.is_available ? 'Available' : 'Unavailable'}
            </span>
          </div>
        )}
      </div>

      {/* Service Content */}
      <div className="p-6">
        <h3 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-orange-600 transition-colors line-clamp-1">
          {getServiceName()}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {service.description || 'Amazing service with great features'}
        </p>

        {/* Service Details */}
        <div className="space-y-2 mb-4 text-sm text-gray-600">
          {service.category && (
            <div className="flex items-center gap-2">
              <span className="font-medium">Category:</span>
              <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">{service.category}</span>
            </div>
          )}
          {service.serves && (
            <div className="flex items-center gap-2">
              <UserGroupIcon className="w-4 h-4" />
              <span>Serves {service.serves}</span>
            </div>
          )}
          {service.max_group_size && (
            <div className="flex items-center gap-2">
              <UserGroupIcon className="w-4 h-4" />
              <span>Max {service.max_group_size} people</span>
            </div>
          )}
          {service.duration && (
            <div className="flex items-center gap-2">
              <ClockIcon className="w-4 h-4" />
              <span>{service.duration.days || service.duration} days</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onView}
            className="flex-1 px-4 py-3 text-sm font-semibold text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 hover:border-gray-400 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <EyeIcon className="w-4 h-4" />
            View Details
          </button>
          <button
            onClick={onBook}
            disabled={service.is_available === false}
            className={`flex-1 px-4 py-3 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
              service.is_available === false
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 hover:shadow-lg'
            }`}
          >
            <ShoppingCartIcon className="w-4 h-4" />
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailsPage;
