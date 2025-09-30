import React from 'react';
import { 
  MapPinIcon, 
  StarIcon, 
  ClockIcon, 
  CurrencyDollarIcon,
  UserGroupIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  EyeIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

const ProviderCard = ({ provider, onClick, onViewDetails, onBook, showDetails = true, showActions = true }) => {
  const getRoleIcon = (role) => {
    switch (role) {
      case 'food_provider':
        return <BuildingStorefrontIcon className="w-5 h-5" />;
      case 'tour_guide':
        return <UserGroupIcon className="w-5 h-5" />;
      case 'event_manager':
        return <CalendarDaysIcon className="w-5 h-5" />;
      case 'hotel_manager':
        return <BuildingOfficeIcon className="w-5 h-5" />;
      default:
        return <UserGroupIcon className="w-5 h-5" />;
    }
  };

  const getPriceRangeColor = (priceRange) => {
    switch (priceRange) {
      case 'low':
        return 'text-green-600 bg-green-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'high':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatPriceRange = (priceRange) => {
    switch (priceRange) {
      case 'low':
        return '$';
      case 'medium':
        return '$$';
      case 'high':
        return '$$$';
      default:
        return '$$';
    }
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <StarIconSolid key={i} className="w-4 h-4 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-4 h-4 text-yellow-400" />
            <StarIconSolid className="w-4 h-4 text-yellow-400 absolute top-0 left-0" style={{ clipPath: 'inset(0 50% 0 0)' }} />
          </div>
        );
      } else {
        stars.push(
          <StarIcon key={i} className="w-4 h-4 text-gray-300" />
        );
      }
    }
    return stars;
  };

  const getDisplayName = () => {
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

  const getSubtitle = () => {
    switch (provider.role) {
      case 'tour_guide':
        return `${provider.experience_level} • ${provider.languages_spoken?.join(', ') || 'Multiple Languages'}`;
      case 'food_provider':
        return provider.cuisine_type?.join(', ') || 'Various Cuisines';
      case 'event_manager':
        return provider.event_categories?.join(', ') || 'Event Planning';
      case 'hotel_manager':
        return provider.facilities?.slice(0, 2).join(', ') || 'Accommodation';
      default:
        return provider.category || '';
    }
  };

  // Helper function to get Unsplash image based on provider role
  const getUnsplashImage = (role) => {
    const imageQueries = {
      'food_provider': 'restaurant,food,dining',
      'tour_guide': 'travel,adventure,tourism',
      'event_manager': 'event,party,celebration',
      'hotel_manager': 'hotel,luxury,accommodation'
    };
    
    const query = imageQueries[role] || 'service,business';
    const randomId = Math.floor(Math.random() * 1000);
    return `https://source.unsplash.com/400x300/?${query}&sig=${randomId}`;
  };

  return (
    <div 
      className="bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100 card-hover"
      onClick={() => onClick && onClick(provider)}
    >
      {/* Image Section */}
      <div className="relative h-56 bg-gradient-to-br from-orange-100 to-pink-100 overflow-hidden">
        <img
          src={provider.profile_picture || getUnsplashImage(provider.role)}
          alt={getDisplayName()}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
          onError={(e) => {
            e.target.src = getUnsplashImage(provider.role);
          }}
        />
        
        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white text-gray-800 shadow-sm">
            {getRoleIcon(provider.role)}
            <span className="ml-1">{provider.category}</span>
          </span>
        </div>

        {/* Price Range Badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getPriceRangeColor(provider.price_range)}`}>
            <CurrencyDollarIcon className="w-3 h-3 mr-1" />
            {formatPriceRange(provider.price_range)}
          </span>
        </div>

        {/* Verified Badge */}
        {provider.verification_status === 'verified' && (
          <div className="absolute bottom-3 right-3">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              ✓ Verified
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-900 truncate flex-1 mr-2">
            {getDisplayName()}
          </h3>
          {provider.role === 'tour_guide' && provider.hourly_rate && (
            <div className="text-right flex-shrink-0">
              <div className="text-lg font-bold text-orange-600">
                ${provider.hourly_rate}
              </div>
              <div className="text-xs text-gray-500">per hour</div>
            </div>
          )}
        </div>

        {/* Subtitle */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-1">
          {getSubtitle()}
        </p>

        {/* Description */}
        {showDetails && (provider.description || provider.bio) && (
          <p className="text-sm text-gray-700 mb-3 line-clamp-2">
            {provider.description || provider.bio}
          </p>
        )}

        {/* Rating and Reviews */}
        <div className="flex items-center mb-3">
          <div className="flex items-center mr-2">
            {renderRatingStars(provider.rating || 4.5)}
          </div>
          <span className="text-sm font-medium text-gray-900 mr-1">
            {(provider.rating || 4.5).toFixed(1)}
          </span>
          <span className="text-sm text-gray-500">
            ({provider.total_reviews || 0} reviews)
          </span>
        </div>

        {/* Additional Info */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center">
            <ClockIcon className="w-4 h-4 mr-1" />
            <span>
              {provider.role === 'tour_guide' ? 'Available Today' : 'Open Now'}
            </span>
          </div>
          
          {/* Location or Delivery Info */}
          {(provider.delivery_areas || provider.specializations) && (
            <div className="flex items-center">
              <MapPinIcon className="w-4 h-4 mr-1" />
              <span className="truncate max-w-20">
                {provider.delivery_areas?.[0] || provider.specializations?.[0] || 'Available'}
              </span>
            </div>
          )}
        </div>

        {/* Tags/Specializations */}
        {showDetails && (
          <div className="mt-3 flex flex-wrap gap-1">
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || [])
              .slice(0, 3)
              .map((tag, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full"
                >
                  {tag}
                </span>
              ))}
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length > 3 && (
              <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                +{(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {showActions && (
          <div className="mt-6 flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetails) {
                  onViewDetails(provider);
                } else if (onClick) {
                  onClick(provider);
                }
              }}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-white border-2 border-orange-500 text-orange-600 rounded-lg hover:bg-orange-50 transition-all duration-200 font-semibold text-sm shadow-sm hover:shadow-md"
            >
              <EyeIcon className="w-5 h-5" />
              View Details
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onBook) {
                  onBook(provider);
                }
              }}
              className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 font-semibold text-sm shadow-md hover:shadow-lg"
            >
              <CalendarIcon className="w-5 h-5" />
              Book Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderCard;