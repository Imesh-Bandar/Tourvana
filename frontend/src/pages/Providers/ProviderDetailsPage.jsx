/**
 * ProviderDetailsPage Component
 * 
 * This page displays comprehensive provider information including:
 * - Provider profile and details
 * - Services and offers (food packages, menu items, events, tickets, hotels, rooms, tours, trips)
 * - Customer reviews and feedback
 * - Booking functionality
 * - Image gallery from Unsplash
 * 
 * Features:
 * - Category-specific service display
 * - Interactive service cards with booking options
 * - Review and rating system
 * - Responsive design with modern UI/UX
 */
import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { searchAPI } from '../../services/api';
import { getUnsplashImage, getCategoryIcon, getImageWithFallback } from '../../utils/imageUtils';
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
  CurrencyDollarIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  ShareIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

const ProviderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('services'); // services, reviews, about

  // Fetch provider details, services, and reviews on component mount
  useEffect(() => {
    fetchProviderDetails();
    fetchProviderReviews();
  }, [id]);

  /**
   * Fetch provider details and their services/offers
   * This includes:
   * - Food Provider: food packages, menu items
   * - Event Manager: events, tickets
   * - Hotel Manager: hotels, rooms
   * - Tour Guide: trips, tour packages
   */
  const fetchProviderDetails = async () => {
    try {
      setLoading(true);

      const response = await searchAPI.getProviderProfile(id);

      if (response.success) {
        setProvider(response.data.provider);
        setServices(response.data.services || []);
      }
    } catch (err) {
      console.error('Error fetching provider details:', err);
      setError('Failed to load provider details');
      toast.error('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch customer reviews and feedback for this provider
   */
  const fetchProviderReviews = async () => {
    try {
      // Mock reviews for demonstration - replace with actual API call
      setReviews([
        {
          id: 1,
          tourist_name: 'John Doe',
          rating: 5,
          comment: 'Excellent service! Highly recommended.',
          date: new Date().toISOString(),
          service_type: 'Food Package'
        },
        {
          id: 2,
          tourist_name: 'Jane Smith',
          rating: 4,
          comment: 'Great experience, will book again.',
          date: new Date().toISOString(),
          service_type: 'Tour Guide'
        }
      ]);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    }
  };

  /**
   * Handle booking navigation based on provider type
   * Tourists can book services, other users are redirected to login
   */
  const handleBookNow = (service = null) => {
    if (!user) {
      toast.error('Please login to book services');
      navigate('/signin');
      return;
    }

    if (user.primary_role !== 'tourist' && user.role !== 'tourist') {
      toast.error('Only tourists can book services');
      return;
    }

    // Navigate to specific booking page based on provider type
    if (service) {
      navigate(`/booking/${id}/service/${service.id}`, { state: { provider, service } });
    } else {
      navigate(`/booking/${id}`, { state: { provider } });
    }
  };

  /**
   * Handle viewing specific service details
   */
  const handleViewService = (service) => {
    // Navigate to service detail modal or page
    navigate(`/providers/${id}/service/${service.id}`, { state: { provider, service } });
  };

  /**
   * Get display name for provider role
   */
  const getRoleDisplayName = (role) => {
    const roleNames = {
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager'
    };
    return roleNames[role] || role;
  };

  /**
   * Render star rating display
   */
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<StarIconSolid key={i} className="w-5 h-5 text-yellow-400" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<StarIcon key={i} className="w-5 h-5 text-yellow-400" />);
      } else {
        stars.push(<StarIcon key={i} className="w-5 h-5 text-gray-300" />);
      }
    }
    return stars;
  };

  /**
   * Get service type label based on provider role
   */
  const getServiceTypeLabel = () => {
    switch (provider?.primary_role) {
      case 'food_provider':
        return { title: 'Food Packages & Menu Items', icon: '🍽️' };
      case 'event_manager':
        return { title: 'Events & Tickets', icon: '🎉' };
      case 'hotel_manager':
        return { title: 'Hotels & Rooms', icon: '🏨' };
      case 'tour_guide':
        return { title: 'Tours & Trip Packages', icon: '🗺️' };
      default:
        return { title: 'Services & Offers', icon: '🏷️' };
    }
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

        {/* Tabbed Content */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('services')}
                className={`px-8 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === 'services'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {getServiceTypeLabel().icon} {getServiceTypeLabel().title}
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`px-8 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === 'reviews'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <ChatBubbleLeftRightIcon className="w-5 h-5 inline-block mr-2" />
                Reviews ({reviews.length})
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`px-8 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === 'about'
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                About
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Services Tab */}
            {activeTab === 'services' && (
              <div>
                {services.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map((service, index) => {
                      const serviceImage = getImageWithFallback(
                        service.image_url || getUnsplashImage(provider.primary_role?.replace('_', ''), 400, 300),
                        provider.primary_role?.replace('_provider', '') || 'service'
                      );
                      
                      return (
                        <div key={service.id || index} className="card-enhanced group cursor-pointer overflow-hidden">
                          {/* Service Image */}
                          <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                            <img
                              src={serviceImage.src}
                              alt={service.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              onError={serviceImage.onError}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                            
                            {/* Price Badge */}
                            <div className="absolute top-4 right-4">
                              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-orange-500 text-white shadow-lg">
                                ${service.price?.toFixed(2) || '0.00'}
                              </span>
                            </div>

                            {/* Availability Badge */}
                            <div className="absolute bottom-4 left-4">
                              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                                service.availability || service.available
                                  ? 'bg-green-500 text-white'
                                  : 'bg-red-500 text-white'
                              }`}>
                                {service.availability || service.available ? (
                                  <>
                                    <CheckCircleIcon className="w-3.5 h-3.5 mr-1" />
                                    Available
                                  </>
                                ) : (
                                  'Unavailable'
                                )}
                              </span>
                            </div>
                          </div>

                          {/* Service Content */}
                          <div className="p-5">
                            <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1">
                              {service.name || service.title}
                            </h3>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                              {service.description || 'No description available'}
                            </p>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                              <button
                                onClick={() => handleViewService(service)}
                                className="btn-secondary flex-1 text-sm font-semibold"
                              >
                                View Details
                              </button>
                              <button
                                onClick={() => handleBookNow(service)}
                                className="btn-primary flex-1 text-sm font-semibold"
                                disabled={!service.availability && !service.available}
                              >
                                Book Now
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <CalendarIcon className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Services Available
                    </h3>
                    <p className="text-gray-600">
                      This provider hasn't listed any services yet.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div>
                {reviews.length > 0 ? (
                  <div className="space-y-6">
                    {reviews.map((review, index) => (
                      <div key={review.id || index} className="border-b border-gray-200 pb-6 last:border-0">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{review.tourist_name}</h4>
                            <p className="text-sm text-gray-500">
                              {new Date(review.date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                        {review.service_type && (
                          <span className="inline-block mt-3 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                            {review.service_type}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Reviews Yet
                    </h3>
                    <p className="text-gray-600">
                      Be the first to review this provider!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* About Tab */}
            {activeTab === 'about' && (
              <div>
                {provider.bio && (
                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">About</h3>
                    <p className="text-gray-700 leading-relaxed">{provider.bio}</p>
                  </div>
                )}
                {getProviderSpecificInfo()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailsPage;