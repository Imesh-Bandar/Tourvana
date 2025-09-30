import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  MapPinIcon,
  StarIcon,
  ClockIcon,
  PhoneIcon,
  EnvelopeIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  CheckCircleIcon,
  ArrowLeftIcon,
  ShareIcon,
  HeartIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid, HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { useAPI } from '../../hooks/useAPI';

const ProviderDetailsPage = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { getProviderDetails } = useAPI();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch provider details
  useEffect(() => {
    const fetchProviderDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/v1/search/providers/${providerId}`, {
          headers: {
            'Authorization': user?.token ? `Bearer ${user.token}` : '',
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Provider not found');
        }

        const data = await response.json();
        if (data.success) {
          setProvider(data.data);
        } else {
          throw new Error(data.message || 'Failed to fetch provider details');
        }
      } catch (error) {
        console.error('Error fetching provider details:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    if (providerId) {
      fetchProviderDetails();
    }
  }, [providerId, user?.token]);

  const handleBooking = () => {
    if (!user) {
      navigate('/signin', { state: { from: `/providers/${providerId}` } });
      return;
    }
    
    if (user.role !== 'tourist') {
      alert('Only tourists can make bookings');
      return;
    }

    navigate(`/booking/${providerId}`, { state: { provider } });
  };

  const handleBack = () => {
    navigate(-1);
  };

  const toggleFavorite = () => {
    setIsFavorited(!isFavorited);
    // TODO: Implement favorite functionality with backend
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: provider?.name || 'Provider Details',
        text: `Check out ${provider?.name || 'this provider'} on Touvana`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'food_provider':
        return <BuildingStorefrontIcon className="w-6 h-6" />;
      case 'tour_guide':
        return <UserGroupIcon className="w-6 h-6" />;
      case 'event_manager':
        return <CalendarDaysIcon className="w-6 h-6" />;
      case 'hotel_manager':
        return <BuildingOfficeIcon className="w-6 h-6" />;
      default:
        return <UserGroupIcon className="w-6 h-6" />;
    }
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<StarIconSolid key={i} className="w-5 h-5 text-yellow-400" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-5 h-5 text-yellow-400" />
            <StarIconSolid className="w-5 h-5 text-yellow-400 absolute top-0 left-0" style={{ clipPath: 'inset(0 50% 0 0)' }} />
          </div>
        );
      } else {
        stars.push(<StarIcon key={i} className="w-5 h-5 text-gray-300" />);
      }
    }
    return stars;
  };

  const formatPriceRange = (priceRange) => {
    switch (priceRange) {
      case 'low':
        return '$ - Budget Friendly';
      case 'medium':
        return '$$ - Mid Range';
      case 'high':
        return '$$$ - Premium';
      default:
        return '$$ - Mid Range';
    }
  };

  const getDisplayName = () => {
    if (!provider) return '';
    switch (provider.role) {
      case 'food_provider':
        return provider.business_name || provider.name;
      case 'event_manager':
        return provider.organization_name || provider.name;
      case 'hotel_manager':
        return provider.hotel_name || provider.name;
      default:
        return provider.name;
    }
  };

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Description */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">About</h3>
        <p className="text-gray-700 leading-relaxed">
          {provider.description || provider.bio || 'No description available.'}
        </p>
      </div>

      {/* Specializations/Services */}
      {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities) && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">
            {provider.role === 'food_provider' && 'Cuisine Types'}
            {provider.role === 'tour_guide' && 'Specializations'}
            {provider.role === 'event_manager' && 'Event Categories'}
            {provider.role === 'hotel_manager' && 'Facilities'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || [])
              .map((item, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full"
                >
                  {item}
                </span>
              ))}
          </div>
        </div>
      )}

      {/* Languages (for tour guides) */}
      {provider.languages_spoken && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Languages Spoken</h3>
          <div className="flex flex-wrap gap-2">
            {provider.languages_spoken.map((language, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
              >
                {language}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Experience Level (for tour guides) */}
      {provider.experience_level && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Experience Level</h3>
          <span className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full capitalize">
            {provider.experience_level}
          </span>
        </div>
      )}

      {/* Delivery Areas (for food providers) */}
      {provider.delivery_areas && provider.delivery_areas.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Delivery Areas</h3>
          <div className="flex flex-wrap gap-2">
            {provider.delivery_areas.map((area, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full"
              >
                {area}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderContactTab = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
      
      <div className="space-y-3">
        <div className="flex items-center">
          <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-3" />
          <span className="text-gray-700">{provider.email}</span>
        </div>
        
        {provider.contact_number && (
          <div className="flex items-center">
            <PhoneIcon className="w-5 h-5 text-gray-400 mr-3" />
            <span className="text-gray-700">{provider.contact_number}</span>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Note:</strong> Contact information is only visible to verified users. 
          Please use the booking system to make reservations.
        </p>
      </div>
    </div>
  );

  const renderReviewsTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Reviews</h3>
        <div className="text-sm text-gray-500">
          {provider.total_reviews || 0} reviews
        </div>
      </div>

      {/* Rating Summary */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center space-x-4">
          <div className="text-4xl font-bold text-gray-900">
            {(provider.rating || 4.5).toFixed(1)}
          </div>
          <div>
            <div className="flex items-center mb-1">
              {renderRatingStars(provider.rating || 4.5)}
            </div>
            <div className="text-sm text-gray-600">
              Based on {provider.total_reviews || 0} reviews
            </div>
          </div>
        </div>
      </div>

      {/* Mock Reviews */}
      <div className="space-y-4">
        {[
          {
            name: 'Sarah Johnson',
            rating: 5,
            date: '2 weeks ago',
            comment: 'Excellent service! Highly recommended for anyone visiting the area.'
          },
          {
            name: 'Mike Chen',
            rating: 4,
            date: '1 month ago',
            comment: 'Great experience overall. Very professional and knowledgeable.'
          },
          {
            name: 'Emma Wilson',
            rating: 5,
            date: '2 months ago',
            comment: 'Amazing! Will definitely book again on my next visit.'
          }
        ].map((review, index) => (
          <div key={index} className="border-b border-gray-200 pb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-600">
                    {review.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="font-medium text-gray-900">{review.name}</div>
                  <div className="text-sm text-gray-500">{review.date}</div>
                </div>
              </div>
              <div className="flex items-center">
                {renderRatingStars(review.rating)}
              </div>
            </div>
            <p className="text-gray-700">{review.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-64 bg-gray-200"></div>
              <div className="p-6 space-y-4">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Provider Not Found</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <button
            onClick={handleBack}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!provider) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Results
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Hero Section */}
          <div className="relative h-64 sm:h-80">
            <img
              src={provider.profile_picture || '/api/placeholder/800/400'}
              alt={getDisplayName()}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = '/api/placeholder/800/400';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            
            {/* Action Buttons */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <button
                onClick={handleShare}
                className="p-2 bg-white/90 hover:bg-white rounded-full shadow-md transition-colors"
              >
                <ShareIcon className="w-5 h-5 text-gray-700" />
              </button>
              <button
                onClick={toggleFavorite}
                className="p-2 bg-white/90 hover:bg-white rounded-full shadow-md transition-colors"
              >
                {isFavorited ? (
                  <HeartIconSolid className="w-5 h-5 text-red-500" />
                ) : (
                  <HeartIcon className="w-5 h-5 text-gray-700" />
                )}
              </button>
            </div>

            {/* Provider Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <div className="p-2 bg-white/20 rounded-lg mr-3">
                      {getRoleIcon(provider.role)}
                    </div>
                    <span className="text-sm bg-white/20 px-2 py-1 rounded-full">
                      {provider.category}
                    </span>
                  </div>
                  <h1 className="text-3xl font-bold mb-2">{getDisplayName()}</h1>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      {renderRatingStars(provider.rating || 4.5)}
                      <span className="ml-2 font-medium">
                        {(provider.rating || 4.5).toFixed(1)}
                      </span>
                      <span className="ml-1 text-white/80">
                        ({provider.total_reviews || 0} reviews)
                      </span>
                    </div>
                    {provider.verification_status === 'verified' && (
                      <div className="flex items-center text-green-300">
                        <CheckCircleIcon className="w-5 h-5 mr-1" />
                        <span className="text-sm">Verified</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Price Info */}
                {provider.hourly_rate && (
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      ${provider.hourly_rate}
                    </div>
                    <div className="text-sm text-white/80">per hour</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-6">
            <div className="flex flex-col lg:flex-row lg:space-x-8">
              {/* Main Content */}
              <div className="flex-1">
                {/* Quick Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <ClockIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-700">Available Today</span>
                  </div>
                  <div className="flex items-center">
                    <CurrencyDollarIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-700">{formatPriceRange(provider.price_range)}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPinIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-700">
                      {provider.delivery_areas?.[0] || provider.specializations?.[0] || 'Available'}
                    </span>
                  </div>
                </div>

                {/* Tabs */}
                <div className="mb-6">
                  <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8">
                      {[
                        { id: 'overview', name: 'Overview' },
                        { id: 'contact', name: 'Contact' },
                        { id: 'reviews', name: 'Reviews' }
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`py-2 px-1 border-b-2 font-medium text-sm ${
                            activeTab === tab.id
                              ? 'border-orange-500 text-orange-600'
                              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                          }`}
                        >
                          {tab.name}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>

                {/* Tab Content */}
                <div className="mb-8">
                  {activeTab === 'overview' && renderOverviewTab()}
                  {activeTab === 'contact' && renderContactTab()}
                  {activeTab === 'reviews' && renderReviewsTab()}
                </div>
              </div>

              {/* Sidebar */}
              <div className="lg:w-80">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-4">
                  <div className="space-y-4">
                    {/* Booking Button */}
                    <button
                      onClick={handleBooking}
                      className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                    >
                      Book Now
                    </button>

                    {/* View Details Button */}
                    <button
                      onClick={() => setActiveTab('contact')}
                      className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                    >
                      View Contact Details
                    </button>

                    {/* Additional Info */}
                    <div className="text-center text-sm text-gray-600">
                      <p>Free cancellation up to 24 hours before</p>
                      <p className="mt-1">Instant booking confirmation</p>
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

export default ProviderDetailsPage;