/**
 * ProviderCard Component
 * 
 * A reusable card component that displays provider information in a visually appealing format.
 * Used throughout the application to show food providers, tour guides, event managers, and hotel managers.
 * 
 * Features:
 * - Responsive design with hover effects
 * - Dynamic image handling with fallbacks
 * - Rating display with stars
 * - Category-specific icons and styling
 * - Action buttons for viewing details and booking
 * 
 * @param {Object} provider - Provider data object
 * @param {Function} onClick - Callback when card is clicked
 * @param {Function} onViewDetails - Callback for view details button
 * @param {Function} onBook - Callback for book now button
 * @param {boolean} showDetails - Whether to show detailed information
 * @param {boolean} showActions - Whether to show action buttons
 */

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
  CalendarIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { getProviderImage, getCategoryIcon, getImageWithFallback } from '../../utils/imageUtils';

const ProviderCard = ({ provider, onClick, onViewDetails, onBook, showDetails = true, showActions = true }) => {
  /**
   * Get the appropriate icon for a provider role
   * @param {string} role - Provider role (food_provider, tour_guide, etc.)
   * @returns {JSX.Element} Icon component
   */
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

  /**
   * Get color classes for price range badge
   * @param {string} priceRange - Price range (low, medium, high)
   * @returns {string} CSS classes for styling
   */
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

  // Get appropriate image for the provider
  const getProviderImageUrl = () => {
    // First try to use gallery images if available
    if (provider.gallery && provider.gallery.length > 0) {
      return provider.gallery[0].url;
    }

    // Then try profile picture
    if (provider.profile_picture) return provider.profile_picture;

    // Finally fall back to generated image
    const specificType = provider.cuisine_type?.[0] ||
      provider.specializations?.[0] ||
      provider.event_categories?.[0] ||
      provider.facilities?.[0] ||
      '';

    return getProviderImage(provider.role, specificType);
  };

  const imageData = getImageWithFallback(
    getProviderImageUrl(),
    provider.role?.replace('_provider', '') || 'business'
  );

  return (
    <div
      className="card-enhanced transition-all duration-300 cursor-pointer group hover:shadow-2xl hover:-translate-y-1"
      onClick={() => onClick && onClick(provider)}
    >
      {/* Image Section */}
      <div className="relative h-52 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden rounded-t-xl">
        <img
          src={imageData.src}
          alt={getDisplayName()}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={imageData.onError}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>

        {/* Category Badge */}
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-sm text-gray-800 shadow-lg border border-white/30">
            <span className="mr-1.5 text-sm">{getCategoryIcon(provider.role)}</span>
            {provider.category || provider.role?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </span>
        </div>

        {/* Price Range Badge */}
        <div className="absolute top-4 right-4">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm shadow-lg border border-white/20 ${getPriceRangeColor(provider.price_range)}`}>
            <CurrencyDollarIcon className="w-3.5 h-3.5 mr-1" />
            {formatPriceRange(provider.price_range)}
          </span>
        </div>

        {/* Verified Badge */}
        {provider.verification_status === 'verified' && (
          <div className="absolute bottom-4 right-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/90 text-white backdrop-blur-sm shadow-lg border border-green-400/30">
              <CheckBadgeIcon className="w-3.5 h-3.5 mr-1" />
              Verified
            </span>
          </div>
        )}

        {/* Featured Badge */}
        {provider.featured && (
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-500/90 text-white backdrop-blur-sm shadow-lg border border-orange-400/30">
              ⭐ Featured
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="card-padding">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 mr-3">
            <h3 className="heading-tertiary text-gray-900 truncate mb-1">
              {getDisplayName()}
            </h3>
            <p className="text-small text-gray-600 line-clamp-1">
              {getSubtitle()}
            </p>
          </div>
          {provider.role === 'tour_guide' && provider.hourly_rate && (
            <div className="text-right flex-shrink-0">
              <div className="text-xl font-bold text-orange-600">
                ${provider.hourly_rate}
              </div>
              <div className="text-xs text-gray-500">per hour</div>
            </div>
          )}
        </div>

        {/* Description */}
        {showDetails && (provider.description || provider.bio) && (
          <p className="text-body text-gray-700 mb-4 line-clamp-2">
            {provider.description || provider.bio}
          </p>
        )}

        {/* Rating and Reviews */}
        <div className="flex items-center mb-4">
          <div className="flex items-center mr-3">
            {renderRatingStars(provider.rating || 4.5)}
          </div>
          <span className="text-sm font-semibold text-gray-900 mr-2">
            {(provider.rating || 4.5).toFixed(1)}
          </span>
          <span className="text-small text-gray-500">
            ({provider.total_reviews || Math.floor(Math.random() * 50) + 10} reviews)
          </span>
        </div>

        {/* Additional Info */}
        <div className="flex items-center justify-between text-small text-gray-500 mb-4">
          <div className="flex items-center">
            <ClockIcon className="w-4 h-4 mr-1.5 text-green-500" />
            <span className="font-medium">
              {provider.role === 'tour_guide' ? 'Available Today' : 'Open Now'}
            </span>
          </div>

          {/* Location or Delivery Info */}
          {(provider.delivery_areas || provider.specializations || provider.location) && (
            <div className="flex items-center">
              <MapPinIcon className="w-4 h-4 mr-1.5 text-blue-500" />
              <span className="truncate max-w-24 font-medium">
                {provider.location || provider.delivery_areas?.[0] || provider.specializations?.[0] || 'Available'}
              </span>
            </div>
          )}
        </div>

        {/* Tags/Specializations */}
        {showDetails && (
          <div className="mb-4 flex flex-wrap gap-2">
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || [])
              .slice(0, 3)
              .map((tag, index) => (
                <span
                  key={index}
                  className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-full border border-gray-200 hover:from-orange-100 hover:to-orange-200 hover:text-orange-700 transition-colors"
                >
                  {tag}
                </span>
              ))}
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length > 3 && (
              <span className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-orange-100 to-orange-200 text-orange-700 rounded-full border border-orange-200">
                +{(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {showActions && (
          <div className="flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetails) {
                  onViewDetails(provider);
                } else if (onClick) {
                  onClick(provider);
                }
              }}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 hover:border-gray-400 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <EyeIcon className="w-4 h-4" />
              View Details
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onBook) {
                  onBook(provider);
                }
              }}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-orange-600 border border-orange-500 rounded-lg hover:from-orange-600 hover:to-orange-700 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              <CalendarIcon className="w-4 h-4" />
              Book Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderCard;