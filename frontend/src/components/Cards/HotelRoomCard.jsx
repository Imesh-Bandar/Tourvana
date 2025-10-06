/**
 * HotelRoomCard Component
 * 
 * A comprehensive card component for displaying hotel room information with enhanced details from backend.
 * Features real-time data integration, enhanced image handling, and responsive design.
 * 
 * Features:
 * - Complete room details from backend
 * - Enhanced image gallery display
 * - Availability and pricing information
 * - Hotel amenities and facilities
 * - Interactive booking capabilities
 * - Responsive design with hover effects
 */

import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// === CONTEXT IMPORTS ===
import { AuthContext } from '../../context/AuthContext';

// === ICON IMPORTS ===
import {
  HomeIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  EyeIcon,
  StarIcon,
  BuildingOfficeIcon,
  PhotoIcon,
  WifiIcon,
  TvIcon,
  AcademicCapIcon,
  CheckCircleIcon,
  XCircleIcon,
  CalendarIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

// === UTILITY IMPORTS ===
import { getImageWithFallback } from '../../utils/imageUtils';

/**
 * HotelRoomCard Component
 * 
 * @param {Object} room - Room data object from backend
 * @param {Object} hotel - Hotel data object from backend
 * @param {Function} onClick - Handler for card click events
 * @param {Function} onViewDetails - Handler for view details button
 * @param {Function} onBook - Handler for book room button
 * @param {boolean} showActions - Whether to show action buttons (default: true)
 */
const HotelRoomCard = ({ room, hotel, onClick, onViewDetails, onBook, showActions = true }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // === HELPER FUNCTIONS ===
  
  /**
   * Get enhanced room image with multiple fallbacks
   * @returns {Object} Image data with src and onError handler
   */
  const getRoomImage = () => {
    // Try multiple image sources from backend
    const possibleImages = [
      room.image_url,
      room.images?.[0],
      room.room_image,
      room.photos?.[0],
      hotel?.image_url,
      hotel?.images?.[0]
    ].filter(Boolean);

    const primaryImage = possibleImages[0] || `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop`;
    
    return getImageWithFallback(primaryImage, 'hotel-room');
  };

  /**
   * Get room availability status
   * @returns {Object} Availability status configuration
   */
  const getRoomAvailability = () => {
    if (room.is_available === false) {
      return {
        label: 'Not Available',
        color: 'bg-red-100 text-red-600 border-red-200',
        canBook: false
      };
    }
    
    if (room.available_rooms !== undefined) {
      if (room.available_rooms <= 0) {
        return {
          label: 'Fully Booked',
          color: 'bg-red-100 text-red-600 border-red-200',
          canBook: false
        };
      }
      
      if (room.available_rooms <= 3) {
        return {
          label: `Only ${room.available_rooms} left`,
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
   * Get room amenities with icons
   * @returns {Array} Formatted amenities with icons
   */
  const getRoomAmenities = () => {
    const amenities = room.amenities || room.facilities || [];
    const amenityIcons = {
      'wifi': <WifiIcon className="w-3 h-3" />,
      'tv': <TvIcon className="w-3 h-3" />,
      'air conditioning': <AcademicCapIcon className="w-3 h-3" />,
      'mini bar': <HomeIcon className="w-3 h-3" />,
      'balcony': <HomeIcon className="w-3 h-3" />,
      'sea view': <EyeIcon className="w-3 h-3" />,
      'city view': <BuildingOfficeIcon className="w-3 h-3" />
    };
    
    return amenities.map(amenity => ({
      name: amenity,
      icon: amenityIcons[amenity.toLowerCase()] || <CheckCircleIcon className="w-3 h-3" />
    }));
  };

  /**
   * Format room price with discounts
   * @returns {Object} Price information
   */
  const getRoomPricing = () => {
    const basePrice = parseFloat(room.price_per_night || room.price || 0);
    const discountedPrice = room.discounted_price ? parseFloat(room.discounted_price) : null;
    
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
      navigate('/signin', { state: { from: `/hotels/${hotel?._id || hotel?.id}` } });
      return;
    }
    
    if (user.role !== 'tourist') {
      return; // Will show disabled state in UI
    }
    
    if (onBook) {
      onBook(room, hotel);
    } else {
      navigate(`/booking/hotel-booking`, { state: { room, hotel } });
    }
  };

  // === COMPONENT DATA ===
  const imageData = getRoomImage();
  const availability = getRoomAvailability();
  const amenities = getRoomAmenities();
  const pricing = getRoomPricing();

  // === RENDER COMPONENT ===
  return (
    <div 
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group cursor-pointer"
      onClick={() => onClick && onClick(room, hotel)}
    >
      {/* === ENHANCED IMAGE SECTION === */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <img
          src={imageData.src}
          alt={room.room_type || room.name || 'Hotel Room'}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={imageData.onError}
        />
        
        {/* Gradient Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        
        {/* Room Type Badge */}
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 text-gray-800 shadow-lg border border-white/30 backdrop-blur-sm">
            <HomeIcon className="w-3 h-3 mr-1.5" />
            {room.room_type || room.type || 'Standard Room'}
          </span>
        </div>

        {/* Availability Status Badge */}
        <div className="absolute top-4 right-4">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg backdrop-blur-sm border ${availability.color}`}>
            {availability.label}
          </span>
        </div>

        {/* Discount Badge */}
        {pricing.hasDiscount && (
          <div className="absolute bottom-4 left-4">
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg border border-red-400/30 backdrop-blur-sm">
              🔥 {pricing.discountPercent}% OFF
            </span>
          </div>
        )}

        {/* Price Badge */}
        <div className="absolute bottom-4 right-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg border border-green-400/30 backdrop-blur-sm">
            <CurrencyDollarIcon className="w-4 h-4 mr-1" />
            ${pricing.finalPrice.toFixed(2)}/night
          </span>
        </div>
      </div>

      {/* === ENHANCED CONTENT SECTION === */}
      <div className="p-6">
        {/* Room Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {room.room_type || room.name || 'Comfortable Room'}
          </h3>
          <p className="text-sm text-gray-600 line-clamp-1">
            {hotel?.hotel_name || hotel?.name || 'Premium Hotel'}
          </p>
          {room.description && (
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed mt-2">
              {room.description}
            </p>
          )}
        </div>

        {/* Hotel Information */}
        {hotel && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white text-sm font-bold">
                {(hotel.hotel_name || hotel.name || 'Hotel').charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-900 text-sm">
                {hotel.hotel_name || hotel.name || 'Premium Hotel'}
              </div>
              <div className="flex items-center gap-3 mt-1">
                {hotel.location && (
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <BuildingOfficeIcon className="w-3 h-3" />
                    {hotel.location}
                  </div>
                )}
                {hotel.rating && (
                  <div className="flex items-center gap-1">
                    <StarIconSolid className="w-3 h-3 text-yellow-400" />
                    <span className="text-xs font-semibold text-gray-700">
                      {hotel.rating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Room Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <UserGroupIcon className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-500">Occupancy</span>
            </div>
            <div className="font-semibold text-gray-900 text-sm">
              {room.max_occupancy || room.capacity || 2} guests
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <HomeIcon className="w-4 h-4 text-green-500" />
              <span className="text-xs text-gray-500">Size</span>
            </div>
            <div className="font-semibold text-gray-900 text-sm">
              {room.room_size || room.size || 'Standard'} {room.room_size && 'sqm'}
            </div>
          </div>

          {room.bed_type && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <HomeIcon className="w-4 h-4 text-purple-500" />
                <span className="text-xs text-gray-500">Bed Type</span>
              </div>
              <div className="font-semibold text-gray-900 text-sm">
                {room.bed_type}
              </div>
            </div>
          )}

          {room.view && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <EyeIcon className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-gray-500">View</span>
              </div>
              <div className="font-semibold text-gray-900 text-sm">
                {room.view}
              </div>
            </div>
          )}
        </div>

        {/* Room Amenities */}
        {amenities.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <PhotoIcon className="w-4 h-4 text-indigo-500" />
              Room Amenities:
            </h4>
            <div className="flex flex-wrap gap-2">
              {amenities.slice(0, 4).map((amenity, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 rounded-full border border-indigo-200"
                >
                  {amenity.icon}
                  {amenity.name}
                </span>
              ))}
              {amenities.length > 4 && (
                <span className="inline-block px-2 py-1 text-xs font-medium bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 rounded-full border border-orange-200">
                  +{amenities.length - 4} more
                </span>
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
              <span className="text-xs text-gray-500 mt-1">per night</span>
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
                  onViewDetails(room, hotel);
                } else {
                  navigate(`/hotels/${hotel?._id || hotel?.id}/rooms/${room._id || room.id}`);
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
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-md hover:shadow-lg"
              >
                <CalendarIcon className="w-4 h-4" />
                Sign In to Book
              </button>
            ) : user.role !== 'tourist' ? (
              <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-200 rounded-lg cursor-not-allowed" title="Only tourists can book rooms">
                <ExclamationTriangleIcon className="w-4 h-4" />
                Not Available
              </div>
            ) : !availability.canBook ? (
              <button
                disabled
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-200 rounded-lg cursor-not-allowed"
              >
                <XCircleIcon className="w-4 h-4" />
                {availability.label}
              </button>
            ) : (
              <button
                onClick={handleBooking}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-md hover:shadow-lg"
              >
                <CalendarIcon className="w-4 h-4" />
                Book Room
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelRoomCard;