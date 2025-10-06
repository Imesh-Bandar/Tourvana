/**
 * TourPackageCard Component
 * 
 * A comprehensive card component for displaying tour package information with enhanced details from backend.
 * Features real-time data integration, enhanced image handling, and responsive design.
 * 
 * Features:
 * - Complete tour package details from backend
 * - Enhanced image display with fallbacks
 * - Tour guide information and ratings
 * - Package inclusions and itinerary highlights
 * - Interactive booking capabilities
 * - Responsive design with hover effects
 */

import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// === CONTEXT IMPORTS ===
import { AuthContext } from '../../context/AuthContext';

// === ICON IMPORTS ===
import {
  MapPinIcon,
  ClockIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  EyeIcon,
  StarIcon,
  GlobeAltIcon,
  PhotoIcon,
  CheckCircleIcon,
  CalendarIcon,
  BackpackIcon,
  ExclamationTriangleIcon,
  LanguageIcon,
  TruckIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

// === UTILITY IMPORTS ===
import { getImageWithFallback } from '../../utils/imageUtils';

/**
 * TourPackageCard Component
 * 
 * @param {Object} tourPackage - Tour package data object from backend
 * @param {Object} tourGuide - Tour guide data object from backend
 * @param {Function} onClick - Handler for card click events
 * @param {Function} onViewDetails - Handler for view details button
 * @param {Function} onBook - Handler for book tour button
 * @param {boolean} showActions - Whether to show action buttons (default: true)
 */
const TourPackageCard = ({ tourPackage, tourGuide, onClick, onViewDetails, onBook, showActions = true }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // === HELPER FUNCTIONS ===
  
  /**
   * Get enhanced tour package image with multiple fallbacks
   * @returns {Object} Image data with src and onError handler
   */
  const getTourImage = () => {
    // Try multiple image sources from backend
    const possibleImages = [
      tourPackage.image_url,
      tourPackage.images?.[0],
      tourPackage.cover_image,
      tourPackage.photos?.[0],
      tourGuide?.profile_picture,
      tourGuide?.image_url
    ].filter(Boolean);

    const primaryImage = possibleImages[0] || `https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop`;
    
    return getImageWithFallback(primaryImage, 'tour-package');
  };

  /**
   * Get tour package availability status
   * @returns {Object} Availability status configuration
   */
  const getTourAvailability = () => {
    if (tourPackage.is_available === false) {
      return {
        label: 'Not Available',
        color: 'bg-red-100 text-red-600 border-red-200',
        canBook: false
      };
    }
    
    if (tourPackage.available_slots !== undefined) {
      if (tourPackage.available_slots <= 0) {
        return {
          label: 'Fully Booked',
          color: 'bg-red-100 text-red-600 border-red-200',
          canBook: false
        };
      }
      
      if (tourPackage.available_slots <= 3) {
        return {
          label: `${tourPackage.available_slots} spots left`,
          color: 'bg-orange-100 text-orange-600 border-orange-200',
          canBook: true
        };
      }
    }
    
    return {
      label: 'Available',
      color: 'bg-green-100 text-green-600 border-green-200',
      canBook: true
    };
  };

  /**
   * Get tour difficulty level with styling
   * @returns {Object} Difficulty configuration
   */
  const getTourDifficulty = () => {
    const difficulty = tourPackage.difficulty_level || tourPackage.difficulty || 'moderate';
    const difficultyConfig = {
      'easy': { label: 'Easy', color: 'bg-green-100 text-green-700', icon: '🚶' },
      'moderate': { label: 'Moderate', color: 'bg-yellow-100 text-yellow-700', icon: '🥾' },
      'challenging': { label: 'Challenging', color: 'bg-orange-100 text-orange-700', icon: '🏔️' },
      'difficult': { label: 'Difficult', color: 'bg-red-100 text-red-700', icon: '⛰️' }
    };
    
    return difficultyConfig[difficulty.toLowerCase()] || difficultyConfig['moderate'];
  };

  /**
   * Format tour duration
   * @returns {string} Formatted duration string
   */
  const getTourDuration = () => {
    if (tourPackage.duration_days && tourPackage.duration_hours) {
      return `${tourPackage.duration_days}D ${tourPackage.duration_hours}H`;
    }
    if (tourPackage.duration_days) {
      return `${tourPackage.duration_days} Days`;
    }
    if (tourPackage.duration_hours) {
      return `${tourPackage.duration_hours} Hours`;
    }
    if (tourPackage.duration) {
      return tourPackage.duration;
    }
    return 'Duration varies';
  };

  /**
   * Get tour inclusions/highlights
   * @returns {Array} List of tour inclusions
   */
  const getTourInclusions = () => {
    return tourPackage.inclusions || 
           tourPackage.highlights || 
           tourPackage.features || 
           [];
  };

  /**
   * Format tour price with discounts
   * @returns {Object} Price information
   */
  const getTourPricing = () => {
    const basePrice = parseFloat(tourPackage.price_per_person || tourPackage.price || 0);
    const discountedPrice = tourPackage.discounted_price ? parseFloat(tourPackage.discounted_price) : null;
    
    return {
      basePrice,
      discountedPrice,
      finalPrice: discountedPrice || basePrice,
      hasDiscount: discountedPrice && discountedPrice < basePrice,
      discountPercent: discountedPrice ? Math.round(((basePrice - discountedPrice) / basePrice) * 100) : 0
    };
  };

  /**
   * Handle booking action with role check
   */
  const handleBooking = (e) => {
    e.stopPropagation();
    
    if (!user) {
      navigate('/signin', { state: { from: `/tours/${tourPackage._id || tourPackage.id}` } });
      return;
    }
    
    if (user.role !== 'tourist') {
      return; // Will show disabled state in UI
    }
    
    if (onBook) {
      onBook(tourPackage, tourGuide);
    } else {
      navigate(`/booking/tour-guide`, { state: { tourPackage, tourGuide } });
    }
  };

  // === COMPONENT DATA ===
  const imageData = getTourImage();
  const availability = getTourAvailability();
  const difficulty = getTourDifficulty();
  const inclusions = getTourInclusions();
  const pricing = getTourPricing();

  // === RENDER COMPONENT ===
  return (
    <div 
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group cursor-pointer"
      onClick={() => onClick && onClick(tourPackage, tourGuide)}
    >
      {/* === ENHANCED IMAGE SECTION === */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-green-50 via-blue-50 to-teal-50">
        <img
          src={imageData.src}
          alt={tourPackage.package_name || tourPackage.title || 'Tour Package'}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={imageData.onError}
        />
        
        {/* Gradient Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        
        {/* Tour Type Badge */}
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 text-gray-800 shadow-lg border border-white/30 backdrop-blur-sm">
            <GlobeAltIcon className="w-3 h-3 mr-1.5" />
            {tourPackage.tour_type || tourPackage.category || 'Adventure Tour'}
          </span>
        </div>

        {/* Availability Status Badge */}
        <div className="absolute top-4 right-4">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg backdrop-blur-sm border ${availability.color}`}>
            {availability.label}
          </span>
        </div>

        {/* Difficulty Badge */}
        <div className="absolute bottom-4 left-4">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg backdrop-blur-sm border ${difficulty.color}`}>
            <span className="mr-1">{difficulty.icon}</span>
            {difficulty.label}
          </span>
        </div>

        {/* Discount Badge */}
        {pricing.hasDiscount && (
          <div className="absolute top-16 left-4">
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg border border-red-400/30 backdrop-blur-sm">
              🔥 {pricing.discountPercent}% OFF
            </span>
          </div>
        )}

        {/* Price Badge */}
        <div className="absolute bottom-4 right-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg border border-green-400/30 backdrop-blur-sm">
            <CurrencyDollarIcon className="w-4 h-4 mr-1" />
            ${pricing.finalPrice.toFixed(2)}/person
          </span>
        </div>
      </div>

      {/* === ENHANCED CONTENT SECTION === */}
      <div className="p-6">
        {/* Tour Package Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
            {tourPackage.package_name || tourPackage.title || 'Amazing Tour Experience'}
          </h3>
          {tourPackage.description && (
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {tourPackage.description}
            </p>
          )}
        </div>

        {/* Tour Guide Information */}
        {tourGuide && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg border border-green-100">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-teal-500 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white text-sm font-bold">
                {(tourGuide.name || 'Guide').charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-900 text-sm">
                {tourGuide.name || 'Professional Guide'}
              </div>
              <div className="flex items-center gap-3 mt-1">
                {tourGuide.experience_level && (
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <BackpackIcon className="w-3 h-3" />
                    {tourGuide.experience_level}
                  </div>
                )}
                {tourGuide.rating && (
                  <div className="flex items-center gap-1">
                    <StarIconSolid className="w-3 h-3 text-yellow-400" />
                    <span className="text-xs font-semibold text-gray-700">
                      {tourGuide.rating.toFixed(1)}
                    </span>
                  </div>
                )}
                {tourGuide.languages_spoken && tourGuide.languages_spoken.length > 0 && (
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <LanguageIcon className="w-3 h-3" />
                    {tourGuide.languages_spoken.slice(0, 2).join(', ')}\n                    {tourGuide.languages_spoken.length > 2 && ` +${tourGuide.languages_spoken.length - 2}`}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tour Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <ClockIcon className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-500">Duration</span>
            </div>
            <div className="font-semibold text-gray-900 text-sm">
              {getTourDuration()}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <UserGroupIcon className="w-4 h-4 text-green-500" />
              <span className="text-xs text-gray-500">Group Size</span>
            </div>
            <div className="font-semibold text-gray-900 text-sm">
              {tourPackage.max_group_size || tourPackage.group_size || 'Small Group'}
            </div>
          </div>

          {tourPackage.starting_location && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <MapPinIcon className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-500">Starts From</span>
              </div>
              <div className="font-semibold text-gray-900 text-sm line-clamp-1">
                {tourPackage.starting_location}
              </div>
            </div>
          )}

          {tourPackage.transportation && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <TruckIcon className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-gray-500">Transport</span>
              </div>
              <div className="font-semibold text-gray-900 text-sm">
                {tourPackage.transportation}
              </div>
            </div>
          )}
        </div>

        {/* Tour Inclusions/Highlights */}
        {inclusions.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <PhotoIcon className="w-4 h-4 text-indigo-500" />
              Tour Includes:
            </h4>
            <div className="space-y-1">
              {inclusions.slice(0, 3).map((inclusion, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircleIcon className="w-3 h-3 text-green-500 flex-shrink-0" />
                  <span className="line-clamp-1">{inclusion}</span>
                </div>
              ))}
              {inclusions.length > 3 && (
                <div className="text-xs text-orange-600 font-medium pl-5">
                  +{inclusions.length - 3} more inclusions
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pricing Information */}
        <div className="mb-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-100">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              {pricing.hasDiscount ? (
                <div className="flex items-center gap-3">
                  <span className="text-lg line-through text-gray-500">
                    ${pricing.basePrice.toFixed(2)}
                  </span>
                  <span className="text-2xl font-bold text-green-600">
                    ${pricing.finalPrice.toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className="text-2xl font-bold text-green-600">
                  ${pricing.finalPrice.toFixed(2)}
                </span>
              )}
              <span className="text-xs text-gray-500 mt-1">per person</span>
            </div>
            {pricing.hasDiscount && (
              <div className="text-right">
                <div className="text-sm font-semibold text-green-600">
                  Save ${(pricing.basePrice - pricing.finalPrice).toFixed(2)}
                </div>
                <div className="text-xs text-gray-500">You save {pricing.discountPercent}%</div>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Action Buttons */}
        {showActions && (
          <div className="flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetails) {
                  onViewDetails(tourPackage, tourGuide);
                } else {
                  navigate(`/tours/${tourPackage._id || tourPackage.id}`);
                }
              }}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
            >
              <EyeIcon className="w-4 h-4" />
              View Details
            </button>
            
            {/* Conditional Booking Button */}
            {!user ? (
              <button
                onClick={handleBooking}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-teal-600 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-300 shadow-md hover:shadow-lg"
              >
                <CalendarIcon className="w-4 h-4" />
                Sign In to Book
              </button>
            ) : user.role !== 'tourist' ? (
              <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-200 rounded-lg cursor-not-allowed" title="Only tourists can book tours">
                <ExclamationTriangleIcon className="w-4 h-4" />
                Not Available
              </div>
            ) : !availability.canBook ? (
              <button
                disabled
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-200 rounded-lg cursor-not-allowed"
              >
                <ExclamationTriangleIcon className="w-4 h-4" />
                {availability.label}
              </button>
            ) : (
              <button
                onClick={handleBooking}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-green-500 to-teal-600 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-300 shadow-md hover:shadow-lg"
              >
                <CalendarIcon className="w-4 h-4" />
                Book Tour
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TourPackageCard;