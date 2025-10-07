import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { searchAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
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
  CheckBadgeIcon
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
  useEffect(() => {
    fetchProviderDetails();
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
                    <div className="flex items-center gap-3 mb-3">
                      <h1 className="text-4xl lg:text-5xl font-bold">{provider.name}</h1>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold bg-white/20 backdrop-blur-sm border border-white/30 ${getCategoryGradient(provider.primary_role)}`}>
                        {getCategoryEmoji(provider.primary_role)} {getRoleDisplayName(provider.primary_role)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-sm lg:text-base mb-6">
                      <div className="flex items-center">
                        <StarIcon className="w-5 h-5 mr-2 fill-yellow-400" />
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
                      className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 shadow-lg"
                    >
                      Book Now
                    </button>
                    <button
                      onClick={() => document.getElementById('services-section').scrollIntoView({ behavior: 'smooth' })}
                      className="bg-white/20 hover:bg-white/30 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 backdrop-blur-sm border border-white/30"
                    >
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
          <div id="services-section" className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <PhotoIcon className="w-6 h-6 text-orange-500" />
              <h2 className="text-2xl font-bold text-gray-900">Services & Offerings</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <div key={service.id || index} className="group border rounded-lg p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">{service.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{service.description}</p>

                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-orange-600">
                      ${service.price?.toFixed(2) || '0.00'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${service.availability
                      ? 'bg-green-100 text-green-700 border border-green-200'
                      : 'bg-red-100 text-red-700 border border-red-200'
                      }`}>
                      {service.availability ? 'Available' : 'Unavailable'}
                    </span>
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