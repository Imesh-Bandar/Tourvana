import React, { useState, useEffect } from 'react';
import { 
  XMarkIcon,
  MapPinIcon, 
  StarIcon, 
  ClockIcon, 
  CurrencyDollarIcon,
  UserGroupIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  CheckBadgeIcon,
  GlobeAltIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { searchAPI } from '../../services/api';

const ProviderDetailsModal = ({ providerId, isOpen, onClose }) => {
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isOpen && providerId) {
      fetchProviderDetails();
    }
  }, [isOpen, providerId]);

  const fetchProviderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await searchAPI.getProviderDetails(providerId);
      if (response.success) {
        setProvider(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load provider details');
      console.error('Error fetching provider details:', err);
    } finally {
      setLoading(false);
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

  const renderProviderItems = () => {
    if (!provider?.items || provider.items.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p>No items available at the moment</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {provider.items.map((item, index) => (
          <div key={item.id || index} className="bg-gray-50 rounded-lg p-4 border">
            {renderItemByType(item)}
          </div>
        ))}
      </div>
    );
  };

  const renderItemByType = (item) => {
    switch (item.type) {
      case 'food_item':
        return (
          <div>
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold text-gray-900">{item.name}</h4>
              <span className="text-lg font-bold text-green-600">${item.price}</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{item.description}</p>
            <div className="flex flex-wrap gap-1 mb-2">
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                {item.category}
              </span>
              {item.dietary_info?.map((diet, idx) => (
                <span key={idx} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                  {diet}
                </span>
              ))}
            </div>
            {item.ingredients && item.ingredients.length > 0 && (
              <p className="text-xs text-gray-500">
                Ingredients: {item.ingredients.join(', ')}
              </p>
            )}
          </div>
        );

      case 'event':
        return (
          <div>
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold text-gray-900">{item.title}</h4>
              <span className="text-lg font-bold text-purple-600">${item.price}</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{item.description}</p>
            <div className="space-y-1 text-xs text-gray-500">
              <p>📅 {new Date(item.event_date).toLocaleDateString()}</p>
              <p>🕒 {new Date(item.start_time).toLocaleTimeString()} - {new Date(item.end_time).toLocaleTimeString()}</p>
              <p>👥 {item.registered_count}/{item.capacity} registered</p>
            </div>
            <span className="inline-block mt-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              {item.category}
            </span>
          </div>
        );

      case 'hotel_room':
        return (
          <div>
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold text-gray-900 capitalize">{item.room_type} Room</h4>
              <span className="text-lg font-bold text-blue-600">${item.price_per_night}/night</span>
            </div>
            <p className="text-sm text-gray-600 mb-2">{item.description}</p>
            <div className="space-y-1 text-xs text-gray-500 mb-2">
              <p>📍 {item.location}</p>
              <p>👥 Up to {item.capacity} guests</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {item.amenities?.map((amenity, idx) => (
                <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        );

      case 'tour_guide_profile':
        return (
          <div className="col-span-full">
            <h4 className="font-semibold text-gray-900 mb-3">Tour Guide Services</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Experience Level:</strong> {item.experience_level}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Hourly Rate:</strong> ${item.hourly_rate}/hour
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Languages:</strong> {item.languages_spoken?.join(', ')}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Specializations:</strong>
                </p>
                <div className="flex flex-wrap gap-1">
                  {item.specializations?.map((spec, idx) => (
                    <span key={idx} className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>
              {item.bio && (
                <div className="col-span-full">
                  <p className="text-sm text-gray-600">
                    <strong>About:</strong> {item.bio}
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div>
            <p className="text-sm text-gray-600">Service details not available</p>
          </div>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Provider Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
              <span className="ml-2 text-gray-600">Loading provider details...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-600">{error}</p>
              <button
                onClick={fetchProviderDetails}
                className="mt-2 text-red-600 hover:text-red-800 text-sm font-medium"
              >
                Try Again
              </button>
            </div>
          )}

          {provider && !loading && (
            <>
              {/* Provider Header */}
              <div className="flex items-start gap-6 mb-6">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                  <img
                    src={provider.profile_picture || '/api/placeholder/150/150'}
                    alt={getDisplayName()}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/api/placeholder/150/150';
                    }}
                  />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {getRoleIcon(provider.role)}
                    <h3 className="text-2xl font-bold text-gray-900">{getDisplayName()}</h3>
                    {provider.verification_status === 'verified' && (
                      <CheckBadgeIcon className="w-6 h-6 text-green-500" />
                    )}
                  </div>
                  
                  <p className="text-gray-600 mb-2">{provider.category}</p>
                  
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center">
                      {renderRatingStars(provider.rating || 4.5)}
                      <span className="ml-2 text-sm font-medium text-gray-900">
                        {(provider.rating || 4.5).toFixed(1)}
                      </span>
                      <span className="ml-1 text-sm text-gray-500">
                        ({provider.total_reviews || 0} reviews)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <EnvelopeIcon className="w-4 h-4 mr-1" />
                      {provider.email}
                    </div>
                    {provider.contact_number && (
                      <div className="flex items-center">
                        <PhoneIcon className="w-4 h-4 mr-1" />
                        {provider.contact_number}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'overview'
                        ? 'border-orange-500 text-orange-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('items')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'items'
                        ? 'border-orange-500 text-orange-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {provider.role === 'food_provider' ? 'Menu Items' : 
                     provider.role === 'event_manager' ? 'Events' :
                     provider.role === 'hotel_manager' ? 'Rooms' : 'Services'}
                    {provider.items_count > 0 && (
                      <span className="ml-2 bg-orange-100 text-orange-800 text-xs px-2 py-0.5 rounded-full">
                        {provider.items_count}
                      </span>
                    )}
                  </button>
                </nav>
              </div>

              {/* Tab Content */}
              <div>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    {/* Description */}
                    {(provider.description || provider.bio) && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">About</h4>
                        <p className="text-gray-700">{provider.description || provider.bio}</p>
                      </div>
                    )}

                    {/* Role-specific details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {provider.role === 'tour_guide' && (
                        <>
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 mb-2">Experience</h4>
                            <p className="text-gray-700 capitalize">{provider.experience_level}</p>
                          </div>
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 mb-2">Rate</h4>
                            <p className="text-2xl font-bold text-orange-600">${provider.hourly_rate}/hour</p>
                          </div>
                        </>
                      )}

                      {provider.role === 'food_provider' && provider.cuisine_type && (
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">Cuisine Types</h4>
                          <div className="flex flex-wrap gap-2">
                            {provider.cuisine_type.map((cuisine, idx) => (
                              <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full">
                                {cuisine}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {provider.role === 'event_manager' && provider.event_categories && (
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">Event Categories</h4>
                          <div className="flex flex-wrap gap-2">
                            {provider.event_categories.map((category, idx) => (
                              <span key={idx} className="px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                                {category}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {provider.role === 'hotel_manager' && provider.facilities && (
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-2">Facilities</h4>
                          <div className="flex flex-wrap gap-2">
                            {provider.facilities.map((facility, idx) => (
                              <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                                {facility}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Additional Info */}
                    {provider.full_details && (
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-2">Additional Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <p><strong>Member Since:</strong> {new Date(provider.full_details.member_since).toLocaleDateString()}</p>
                          {provider.full_details.last_login && (
                            <p><strong>Last Active:</strong> {new Date(provider.full_details.last_login).toLocaleDateString()}</p>
                          )}
                          {provider.full_details.license_number && (
                            <p><strong>License:</strong> {provider.full_details.license_number}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'items' && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {provider.role === 'food_provider' ? 'Menu Items' : 
                         provider.role === 'event_manager' ? 'Upcoming Events' :
                         provider.role === 'hotel_manager' ? 'Available Rooms' : 'Services'}
                      </h4>
                      <span className="text-sm text-gray-500">
                        {provider.items_count} {provider.items_count === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                    {renderProviderItems()}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
            <button
              className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
              onClick={() => {
                // TODO: Implement contact/booking functionality
                alert('Contact/booking functionality coming soon!');
              }}
            >
              Contact Provider
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderDetailsModal;