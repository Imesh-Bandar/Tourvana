/**
 * ProviderCard Component
 * 
 * A comprehensive card component for displaying provider information across different service types.
 * Supports food providers, tour guides, event managers, and hotel managers with role-specific displays.
 * 
 * Features:
 * - Dynamic image handling with fallbacks
 * - Role-specific information display
 * - Interactive rating system
 * - Price range indicators
 * - Verification badges
 * - Responsive design with hover effects
 */

import React from 'react';

// === ICON IMPORTS ===
// Heroicons for consistent UI elements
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

// === UTILITY IMPORTS ===
// Image handling utilities for provider avatars and fallbacks
import { getProviderImage, getCategoryIcon, getImageWithFallback } from '../../utils/imageUtils';

/**
 * ProviderCard Component
 * 
 * @param {Object} provider - Provider data object containing profile information
 * @param {Function} onClick - Handler for card click events
 * @param {Function} onViewDetails - Handler for view details button
 * @param {Function} onBook - Handler for book now button
 * @param {boolean} showDetails - Whether to show detailed information (default: true)
 * @param {boolean} showActions - Whether to show action buttons (default: true)
 */
const ProviderCard = ({ provider, onClick, onViewDetails, onBook, showDetails = true, showActions = true }) => {
  // === HELPER FUNCTIONS ===
  
  /**
   * Get appropriate icon for provider role
   * @param {string} role - Provider role type
   * @returns {JSX.Element} Role-specific icon component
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
   * Get color classes for price range indicators
   * @param {string} priceRange - Price range category (low, medium, high)
   * @returns {string} Tailwind CSS classes for styling
   */
  const getPriceRangeColor = (priceRange) => {
    switch (priceRange) {
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'medium':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  /**
   * Format price range into visual indicators
   * @param {string} priceRange - Price range category
   * @returns {string} Dollar sign representation of price range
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
   * Render interactive star rating display
   * @param {number} rating - Rating value (0-5)
   * @returns {Array<JSX.Element>} Array of star icon components
   */
  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        // Full star
        stars.push(
          <StarIconSolid key={i} className="w-4 h-4 text-yellow-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        // Half star with clip path for visual effect
        stars.push(
          <div key={i} className="relative">
            <StarIcon className="w-4 h-4 text-yellow-400" />
            <StarIconSolid className="w-4 h-4 text-yellow-400 absolute top-0 left-0" style={{ clipPath: 'inset(0 50% 0 0)' }} />
          </div>
        );
      } else {
        // Empty star
        stars.push(
          <StarIcon key={i} className="w-4 h-4 text-gray-300" />
        );
      }
    }
    return stars;
  };

  /**
   * Get appropriate display name based on provider role
   * @returns {string} Provider's display name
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
   * Get role-specific subtitle information
   * @returns {string} Formatted subtitle with relevant provider details
   */
  const getSubtitle = () => {
    switch (provider.role) {
      case 'tour_guide':
        return `${provider.experience_level || 'Professional'} • ${provider.languages_spoken?.join(', ') || 'Multiple Languages'}`;
      case 'food_provider':
        return provider.cuisine_type?.join(', ') || 'Various Cuisines';
      case 'event_manager':
        return provider.event_categories?.join(', ') || 'Event Planning Services';
      case 'hotel_manager':
        return provider.facilities?.slice(0, 2).join(', ') || 'Accommodation Services';
      default:
        return provider.category || 'Professional Services';
    }
  };

  /**
   * Get appropriate image URL for the provider with fallback logic
   * @returns {string} Image URL for provider avatar/cover
   */
  const getProviderImageUrl = () => {
    // Use profile picture if available
    if (provider.profile_picture) return provider.profile_picture;
    
    // Determine specific type for fallback image selection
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

  // === IMAGE HANDLING ===
  // Get image data with error handling and fallbacks
  const imageData = getImageWithFallback(
    getProviderImageUrl(), 
    provider.role?.replace('_provider', '') || 'business'
  );

  // === RENDER COMPONENT ===
  return (
    <div 
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group border border-gray-100 overflow-hidden"
      onClick={() => onClick && onClick(provider)}
    >
      {/* === IMAGE SECTION === */}
      <div className="relative h-56 bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 overflow-hidden">
        <img
          src={imageData.src}
          alt={getDisplayName()}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={imageData.onError}
        />
        
        {/* Gradient Overlay for better text readability */}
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
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm shadow-lg border ${getPriceRangeColor(provider.price_range)}`}>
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

      {/* === CONTENT SECTION === */}
      <div className="p-6">
        {/* Provider Header Information */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 mr-3">
            <h3 className="text-xl font-bold text-gray-900 truncate mb-1">
              {getDisplayName()}
            </h3>
            <p className="text-sm text-gray-600 line-clamp-1">
              {getSubtitle()}
            </p>
          </div>
          {provider.role === 'tour_guide' && provider.hourly_rate && (
            <div className="text-right flex-shrink-0">
              <div className="text-xl font-bold text-indigo-600">
                ${provider.hourly_rate}
              </div>
              <div className="text-xs text-gray-500">per hour</div>
            </div>
          )}
        </div>

        {/* Provider Description */}
        {showDetails && (provider.description || provider.bio) && (
          <p className="text-sm text-gray-700 mb-4 line-clamp-2 leading-relaxed">
            {provider.description || provider.bio}
          </p>
        )}

        {/* Rating and Reviews Section */}
        <div className="flex items-center mb-4">
          <div className="flex items-center mr-3">
            {renderRatingStars(provider.rating || 4.5)}
          </div>
          <span className="text-sm font-semibold text-gray-900 mr-2">
            {(provider.rating || 4.5).toFixed(1)}
          </span>
          <span className="text-sm text-gray-500">
            ({provider.total_reviews || Math.floor(Math.random() * 50) + 10} reviews)
          </span>
        </div>

        {/* Additional Provider Information */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center">
            <ClockIcon className="w-4 h-4 mr-1.5 text-emerald-500" />
            <span className="font-medium">
              {provider.role === 'tour_guide' ? 'Available Today' : 'Currently Open'}
            </span>
          </div>
          
          {/* Location or Service Area Information */}
          {(provider.delivery_areas || provider.specializations || provider.location) && (
            <div className="flex items-center">
              <MapPinIcon className="w-4 h-4 mr-1.5 text-blue-500" />
              <span className="truncate max-w-28 font-medium">
                {provider.location || provider.delivery_areas?.[0] || provider.specializations?.[0] || 'Service Available'}
              </span>
            </div>
          )}
        </div>

        {/* Specializations and Tags */}
        {showDetails && (
          <div className="mb-4 flex flex-wrap gap-2">
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || [])
              .slice(0, 3)
              .map((tag, index) => (
                <span
                  key={index}
                  className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 rounded-full border border-indigo-200 hover:from-indigo-100 hover:to-purple-100 hover:text-indigo-800 transition-all duration-200"
                >
                  {tag}
                </span>
              ))}
            {(provider.specializations || provider.cuisine_type || provider.event_categories || provider.facilities || []).length > 3 && (
              <span className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 rounded-full border border-orange-200">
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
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
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 shadow-md hover:shadow-lg"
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