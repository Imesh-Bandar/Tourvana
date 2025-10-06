// ============================================================================
// IMPORT SECTION
// ============================================================================
// React core
import React from 'react';

// Heroicons - UI icons for enhanced visual elements
import { 
  MapPinIcon,        // Location icon
  StarIcon,          // Rating star (outline)
  ClockIcon,         // Time/availability icon
  CurrencyDollarIcon, // Price/payment icon
  UserGroupIcon,     // Group size/people icon
  BuildingStorefrontIcon, // Food provider icon
  CalendarDaysIcon,  // Event/calendar icon
  BuildingOfficeIcon, // Hotel/building icon
  EyeIcon,           // View details icon
  CalendarIcon,      // Booking calendar icon
  CheckBadgeIcon     // Verification badge icon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid'; // Filled star for ratings

// Utility functions for image handling and fallbacks
import { getProviderImage, getCategoryIcon, getImageWithFallback } from '../../utils/imageUtils';

// ============================================================================
// PROVIDER CARD COMPONENT
// ============================================================================
/**
 * ProviderCard Component
 * 
 * Displays a provider's information in a card format with image, details,
 * ratings, and action buttons. Used across browse pages for all provider types.
 * 
 * @param {Object} provider - Provider data object from backend
 * @param {Function} onClick - Handler when card is clicked
 * @param {Function} onViewDetails - Handler for view details button
 * @param {Function} onBook - Handler for book/reserve button
 * @param {Boolean} showDetails - Whether to show detailed information (default: true)
 * @param {Boolean} showActions - Whether to show action buttons (default: true)
 */
const ProviderCard = ({ provider, onClick, onViewDetails, onBook, showDetails = true, showActions = true }) => {
  // ============================================================================
  // HELPER FUNCTIONS SECTION
  // ============================================================================
  
  /**
   * Returns the appropriate icon component based on provider role
   * @param {String} role - Provider role (food_provider, tour_guide, etc.)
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
   * Returns color classes for price range badge
   * @param {String} priceRange - Price range category (low, medium, high)
   * @returns {String} Tailwind CSS classes for styling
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

  /**
   * Formats price range into dollar signs for display
   * @param {String} priceRange - Price range category
   * @returns {String} Dollar sign representation ($, $$, $$$)
   */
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

  /**
   * Renders star icons based on rating value
   * @param {Number} rating - Rating value (0-5)
   * @returns {Array<JSX.Element>} Array of star icon components
   */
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

  /**
   * Gets the appropriate display name based on provider type
   * Different provider types have different name fields
   * @returns {String} Provider's display name
   */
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

  /**
   * Generates subtitle text based on provider type and specializations
   * @returns {String} Formatted subtitle string
   */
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

  /**
   * Retrieves the best available image URL for the provider
   * Falls back to default images if profile picture is not available
   * @returns {String} Image URL
   */
  const getProviderImageUrl = () => {
    if (provider.profile_picture) return provider.profile_picture;
    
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

  // ============================================================================
  // UI RENDERING SECTION
  // ============================================================================
  
  return (
    <div 
      className="card-enhanced transition-smooth cursor-pointer group"
      onClick={() => onClick && onClick(provider)}
    >
      {/* ========================================
          IMAGE SECTION WITH BADGES
          Displays provider image with overlays
      ======================================== */}
      <div className="relative h-52 bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 overflow-hidden">
        <img
          src={imageData.src}
          alt={getDisplayName()}
          className="card-image group-hover:scale-105"
          onError={imageData.onError}
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
        
        {/* Category Badge - Shows provider type */}
        <div className="absolute top-4 left-4 z-10">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-800 shadow-lg border border-white/20">
            <span className="mr-1.5 text-sm">{getCategoryIcon(provider.role)}</span>
            {provider.category || provider.role?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </span>
        </div>

        {/* Price Range Badge - Shows relative pricing level */}
        <div className="absolute top-4 right-4 z-10">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm shadow-lg border border-white/20 ${getPriceRangeColor(provider.price_range)}`}>
            <CurrencyDollarIcon className="w-3.5 h-3.5 mr-1" />
            {formatPriceRange(provider.price_range)}
          </span>
        </div>

        {/* Verified Badge - Shows if provider is verified */}
        {provider.verification_status === 'verified' && (
          <div className="absolute bottom-4 right-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-500/90 text-white backdrop-blur-sm shadow-lg border border-green-400/30">
              <CheckBadgeIcon className="w-3.5 h-3.5 mr-1" />
              Verified
            </span>
          </div>
        )}

        {/* Featured Badge - Highlights premium/featured providers */}
        {provider.featured && (
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-500/90 text-white backdrop-blur-sm shadow-lg border border-orange-400/30">
              ⭐ Featured
            </span>
          </div>
        )}
      </div>

      {/* ========================================
          CONTENT SECTION
          Provider details, ratings, and info
      ======================================== */}
      <div className="card-padding bg-white">
        {/* Header - Name, subtitle, and pricing */}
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

        {/* Description - Provider bio/description */}
        {showDetails && (provider.description || provider.bio) && (
          <p className="text-body text-gray-700 mb-4 line-clamp-2">
            {provider.description || provider.bio}
          </p>
        )}

        {/* Rating and Reviews - Star rating display */}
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

        {/* Additional Info - Availability and location */}
        <div className="flex items-center justify-between text-small text-gray-600 mb-4">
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

        {/* Tags/Specializations - Provider specialties and features */}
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

        {/* Action Buttons - View details and book now */}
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
              className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm font-semibold"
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
              className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm font-semibold"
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