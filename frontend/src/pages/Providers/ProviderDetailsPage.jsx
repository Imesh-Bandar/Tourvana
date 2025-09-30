import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import {
  StarIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  CheckBadgeIcon,
  CalendarDaysIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

const ProviderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      // Fetch provider details from the search API or profile API
      const response = await api.get(`/profile/user/${id}`);
      setProvider(response.data?.data || response.data);
    } catch (err) {
      console.error('Error fetching provider details:', err);
      setError('Failed to load provider details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      navigate('/signin', { state: { from: `/providers/${id}` } });
      return;
    }
    
    if (user.primary_role !== 'tourist') {
      alert('Only tourists can make bookings');
      return;
    }

    // Route to specific booking page based on provider type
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
      default:
        navigate('/booking/create', { state: { provider } });
        break;
    }
  };

  const handleViewDetails = () => {
    handleBookNow();
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <StarIconSolid key={i} className="w-5 h-5 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-5 h-5 text-yellow-400" />
            <StarIconSolid className="w-5 h-5 text-yellow-400 absolute top-0 left-0" style={{ clipPath: 'inset(0 50% 0 0)' }} />
          </div>
        );
      } else {
        stars.push(
          <StarIcon key={i} className="w-5 h-5 text-gray-300" />
        );
      }
    }
    return stars;
  };

  const getDisplayName = () => {
    if (!provider) return '';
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

  const getDescription = () => {
    if (!provider) return '';
    const role = provider.roles?.[provider.primary_role];
    return role?.description || role?.bio || '';
  };

  const getRoleSpecificInfo = () => {
    if (!provider) return null;
    
    const role = provider.roles?.[provider.primary_role];
    
    switch (provider.primary_role) {
      case 'tour_guide':
        return (
          <div className="space-y-3">
            {role?.experience_level && (
              <div className="flex items-center text-gray-700">
                <UserGroupIcon className="w-5 h-5 mr-2" />
                <span>Experience: {role.experience_level}</span>
              </div>
            )}
            {role?.languages_spoken && role.languages_spoken.length > 0 && (
              <div className="flex items-start text-gray-700">
                <span className="font-medium mr-2">Languages:</span>
                <span>{role.languages_spoken.join(', ')}</span>
              </div>
            )}
            {role?.specializations && role.specializations.length > 0 && (
              <div className="flex items-start text-gray-700">
                <span className="font-medium mr-2">Specializations:</span>
                <div className="flex flex-wrap gap-2">
                  {role.specializations.map((spec, idx) => (
                    <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {role?.hourly_rate && (
              <div className="flex items-center text-gray-700">
                <CurrencyDollarIcon className="w-5 h-5 mr-2" />
                <span className="text-lg font-semibold">${role.hourly_rate}/hour</span>
              </div>
            )}
          </div>
        );
      
      case 'food_provider':
        return (
          <div className="space-y-3">
            {role?.cuisine_type && role.cuisine_type.length > 0 && (
              <div className="flex items-start text-gray-700">
                <span className="font-medium mr-2">Cuisine:</span>
                <div className="flex flex-wrap gap-2">
                  {role.cuisine_type.map((cuisine, idx) => (
                    <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                      {cuisine}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {role?.delivery_areas && role.delivery_areas.length > 0 && (
              <div className="flex items-start text-gray-700">
                <MapPinIcon className="w-5 h-5 mr-2 flex-shrink-0" />
                <div>
                  <span className="font-medium">Delivery Areas:</span>
                  <div className="text-sm mt-1">{role.delivery_areas.join(', ')}</div>
                </div>
              </div>
            )}
          </div>
        );
      
      case 'event_manager':
        return (
          <div className="space-y-3">
            {role?.event_categories && role.event_categories.length > 0 && (
              <div className="flex items-start text-gray-700">
                <span className="font-medium mr-2">Event Types:</span>
                <div className="flex flex-wrap gap-2">
                  {role.event_categories.map((category, idx) => (
                    <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      
      case 'hotel_manager':
        return (
          <div className="space-y-3">
            {role?.facilities && role.facilities.length > 0 && (
              <div className="flex items-start text-gray-700">
                <span className="font-medium mr-2">Facilities:</span>
                <div className="flex flex-wrap gap-2">
                  {role.facilities.map((facility, idx) => (
                    <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                      {facility}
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
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading provider details...</p>
        </div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Provider Not Found</h2>
          <p className="text-gray-600 mb-4">{error || 'The provider you are looking for does not exist.'}</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 mr-2" />
            <span>Back</span>
          </button>
        </div>
      </div>

      {/* Provider Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              {/* Cover Image */}
              <div className="h-64 bg-gradient-to-r from-orange-500 to-pink-500 relative">
                <img
                  src={provider.profile_picture || '/api/placeholder/800/400'}
                  alt={getDisplayName()}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/api/placeholder/800/400';
                  }}
                />
                {provider.verification_status === 'verified' && (
                  <div className="absolute top-4 right-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      <CheckBadgeIcon className="w-5 h-5 mr-1" />
                      Verified
                    </span>
                  </div>
                )}
              </div>

              {/* Provider Info */}
              <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {getDisplayName()}
                </h1>
                
                {/* Rating */}
                <div className="flex items-center mb-4">
                  <div className="flex items-center mr-2">
                    {renderRatingStars(4.5)}
                  </div>
                  <span className="text-lg font-medium text-gray-900 mr-2">4.5</span>
                  <span className="text-gray-500">(120 reviews)</span>
                </div>

                {/* Description */}
                <p className="text-gray-700 mb-6 leading-relaxed">
                  {getDescription()}
                </p>

                {/* Role-specific Information */}
                {getRoleSpecificInfo()}
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
              <div className="space-y-3">
                <div className="flex items-center text-gray-700">
                  <EnvelopeIcon className="w-5 h-5 mr-3 text-gray-400" />
                  <span>{provider.email}</span>
                </div>
                {provider.contact_number && (
                  <div className="flex items-center text-gray-700">
                    <PhoneIcon className="w-5 h-5 mr-3 text-gray-400" />
                    <span>{provider.contact_number}</span>
                  </div>
                )}
                <div className="flex items-center text-gray-700">
                  <ClockIcon className="w-5 h-5 mr-3 text-gray-400" />
                  <span>Available Today</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-4">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Book This Provider</h3>
              
              {provider.primary_role === 'tour_guide' && provider.roles?.tour_guide?.hourly_rate && (
                <div className="mb-4 p-4 bg-orange-50 rounded-lg">
                  <div className="text-sm text-gray-600">Starting from</div>
                  <div className="text-3xl font-bold text-orange-600">
                    ${provider.roles.tour_guide.hourly_rate}
                    <span className="text-lg text-gray-600">/hour</span>
                  </div>
                </div>
              )}

              <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm text-gray-600">
                  <CalendarDaysIcon className="w-5 h-5 mr-2" />
                  <span>Flexible booking dates</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <CheckBadgeIcon className="w-5 h-5 mr-2" />
                  <span>Instant confirmation</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <UserGroupIcon className="w-5 h-5 mr-2" />
                  <span>Professional service</span>
                </div>
              </div>

              <button
                onClick={handleBookNow}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors mb-3"
              >
                Book Now
              </button>

              <button
                onClick={handleViewDetails}
                className="w-full border border-orange-500 text-orange-500 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors"
              >
                View Details
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                You won't be charged yet
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailsPage;