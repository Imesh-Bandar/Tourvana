import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  MapPinIcon,
  EnvelopeIcon,
  PhoneIcon,
  StarIcon,
  CalendarIcon,
  CheckBadgeIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PhotoIcon,
  ShoppingBagIcon,
  BuildingOfficeIcon,
  TicketIcon
} from '@heroicons/react/24/outline';

const ProviderDetailPage = () => {
  const { providerId, providerType } = useParams(); // providerType: tour_guide, event_manager, food_provider, hotel_manager
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [packages, setPackages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('packages');

  useEffect(() => {
    fetchProviderDetails();
  }, [providerId, providerType]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch provider profile
      const profileResponse = await api.profile.getProfileById(providerId);
      if (profileResponse.success) {
        setProvider(profileResponse.data.user);
      }

      // Fetch packages/offerings based on provider type
      await fetchProviderOfferings();

      // Fetch gallery images using public endpoint
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';
        const galleryResponse = await fetch(
          `${API_BASE_URL}/provider/gallery/public/${providerId}`
        );
        const galleryData = await galleryResponse.json();
        if (galleryData.success && galleryData.data?.images) {
          setGallery(galleryData.data.images);
        }
      } catch (error) {
        console.log('Gallery not available:', error);
        setGallery([]);
      }

    } catch (error) {
      console.error('Error fetching provider details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProviderOfferings = async () => {
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/v1';
      let response;
      
      switch (providerType) {
        case 'tour_guide':
          // Fetch public packages from this tour guide
          response = await fetch(
            `${API_BASE_URL}/trip-packages/public?page=1&limit=20`
          );
          const tourData = await response.json();
          if (tourData.success && tourData.data?.packages) {
            // Filter by tour guide ID
            const guidePacks = tourData.data.packages.filter(
              pkg => pkg.tour_guide_id?._id === providerId || pkg.tour_guide_id === providerId
            );
            setPackages(guidePacks);
          }
          break;
          
        case 'event_manager':
          // Fetch public events from this manager
          response = await fetch(
            `${API_BASE_URL}/Event-Manager/public?manager_id=${providerId}&page=1&limit=20`
          );
          const eventData = await response.json();
          if (eventData.success && eventData.data?.events) {
            setPackages(eventData.data.events);
          }
          break;
          
        case 'food_provider':
          // Fetch menu items from this provider
          response = await fetch(
            `${API_BASE_URL}/public/food/items?provider_id=${providerId}&page=1&limit=20`
          );
          const foodData = await response.json();
          if (foodData.success && foodData.data) {
            setPackages(foodData.data);
          }
          break;
          
        case 'hotel_manager':
          // Fetch rooms from this manager
          response = await fetch(
            `${API_BASE_URL}/public/hotels/rooms?manager_id=${providerId}`
          );
          const hotelData = await response.json();
          if (hotelData.success) {
            setPackages(hotelData.data?.rooms || hotelData.data || []);
          }
          break;
          
        default:
          setPackages([]);
      }
    } catch (error) {
      console.error('Error fetching provider offerings:', error);
      setPackages([]);
    }
  };

  const getProviderTypeIcon = () => {
    const icons = {
      tour_guide: <MapPinIcon className="w-8 h-8 text-blue-600" />,
      event_manager: <TicketIcon className="w-8 h-8 text-purple-600" />,
      food_provider: <ShoppingBagIcon className="w-8 h-8 text-orange-600" />,
      hotel_manager: <BuildingOfficeIcon className="w-8 h-8 text-green-600" />
    };
    return icons[providerType] || <UserGroupIcon className="w-8 h-8 text-gray-600" />;
  };

  const getProviderTypeName = () => {
    const names = {
      tour_guide: 'Tour Guide',
      event_manager: 'Event Manager',
      food_provider: 'Food Provider',
      hotel_manager: 'Hotel Manager'
    };
    return names[providerType] || 'Provider';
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
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Provider Not Found</h2>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative h-80 bg-gradient-to-r from-orange-500 to-red-500">
        {gallery[0] && (
          <img
            src={gallery[0].url || gallery[0]}
            alt="Cover"
            className="w-full h-full object-cover opacity-50"
          />
        )}
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-6">
            <button
              onClick={() => navigate(-1)}
              className="text-white mb-4 hover:underline"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      {/* Provider Info Card */}
      <div className="container mx-auto px-6 -mt-24 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Profile Picture */}
            <div className="flex-shrink-0">
              <div className="relative">
                <img
                  src={provider.profile_picture || 'https://via.placeholder.com/150'}
                  alt={provider.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
                {provider.is_verified && (
                  <div className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-2">
                    <CheckBadgeIcon className="w-6 h-6 text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Provider Details */}
            <div className="flex-grow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    {getProviderTypeIcon()}
                    <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                      {getProviderTypeName()}
                    </span>
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {provider.business_name || provider.name}
                  </h1>
                  {provider.average_rating && (
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <StarIcon
                            key={i}
                            className={`w-5 h-5 ${
                              i < Math.floor(provider.average_rating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-lg font-semibold">{provider.average_rating.toFixed(1)}</span>
                      <span className="text-gray-500">({provider.total_reviews || 0} reviews)</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => navigate(`/booking/contact/${providerId}`)}
                  className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition"
                >
                  Contact Provider
                </button>
              </div>

              {/* Quick Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                {provider.location && (
                  <div className="flex items-start gap-3">
                    <MapPinIcon className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium text-gray-900">{provider.location}</p>
                    </div>
                  </div>
                )}
                
                {provider.contact_number && (
                  <div className="flex items-start gap-3">
                    <PhoneIcon className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium text-gray-900">{provider.contact_number}</p>
                    </div>
                  </div>
                )}

                {provider.email && (
                  <div className="flex items-start gap-3">
                    <EnvelopeIcon className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{provider.email}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bio */}
          {provider.bio && (
            <div className="mt-6 pt-6 border-t">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">About</h3>
              <p className="text-gray-600 leading-relaxed">{provider.bio}</p>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{packages.length}</p>
              <p className="text-sm text-gray-600">
                {providerType === 'tour_guide' ? 'Tour Packages' :
                 providerType === 'food_provider' ? 'Menu Items' :
                 providerType === 'event_manager' ? 'Events' : 'Rooms'}
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">{provider.total_reviews || 0}</p>
              <p className="text-sm text-gray-600">Reviews</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-gray-900">
                {provider.years_of_experience || new Date().getFullYear() - new Date(provider.createdAt).getFullYear()}
              </p>
              <p className="text-sm text-gray-600">Years Experience</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {provider.is_verified ? 'Verified' : 'Unverified'}
              </p>
              <p className="text-sm text-gray-600">Status</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {['packages', 'gallery', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="pb-12">
          {/* Packages Tab */}
          {activeTab === 'packages' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500">No offerings available at the moment</p>
                </div>
              ) : (
                packages.map((pkg) => (
                  <div
                    key={pkg._id}
                    className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition cursor-pointer"
                    onClick={() => navigate(`/package/${providerType}/${pkg._id}`)}
                  >
                    {pkg.images && pkg.images[0] && (
                      <img
                        src={pkg.images[0]}
                        alt={pkg.name || pkg.package_name}
                        className="w-full h-48 object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h3 className="font-bold text-lg text-gray-900 mb-2">
                        {pkg.name || pkg.package_name || pkg.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {pkg.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <StarIcon className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-semibold">
                            {pkg.average_rating?.toFixed(1) || '5.0'}
                          </span>
                        </div>
                        <span className="text-xl font-bold text-orange-600">
                          ${pkg.price_per_person || pkg.price || pkg.ticket_price || pkg.price_per_night}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Gallery Tab */}
          {activeTab === 'gallery' && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <PhotoIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No photos available</p>
                </div>
              ) : (
                gallery.map((image, index) => (
                  <div key={index} className="aspect-square rounded-lg overflow-hidden">
                    <img
                      src={image.url || image}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                ))
              )}
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl">
                  <p className="text-gray-500">No reviews yet</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review._id} className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-start gap-4">
                      <img
                        src={review.user?.profile_picture || 'https://via.placeholder.com/48'}
                        alt={review.user?.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className="flex-grow">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-gray-900">{review.user?.name}</h4>
                            <p className="text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <StarIcon
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailPage;
