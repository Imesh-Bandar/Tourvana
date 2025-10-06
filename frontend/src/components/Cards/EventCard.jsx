/**
 * EventCard Component
 * 
 * A comprehensive card component for displaying event information with enhanced details from backend.
 * Features real-time data integration, enhanced image handling, and responsive design.
 * 
 * Features:
 * - Complete event details from backend
 * - Enhanced image display with fallbacks
 * - Ticket availability and pricing
 * - Event manager information
 * - Interactive booking capabilities
 * - Responsive design with hover effects
 */

import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// === CONTEXT IMPORTS ===
import { AuthContext } from '../../context/AuthContext';

// === ICON IMPORTS ===
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  TicketIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  EyeIcon,
  StarIcon,
  BuildingOfficeIcon,
  PhotoIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

// === UTILITY IMPORTS ===
import { getImageWithFallback } from '../../utils/imageUtils';
import { formatBookingDate, formatBookingTime } from '../../utils/bookingHelpers';

/**
 * EventCard Component
 * 
 * @param {Object} event - Event data object from backend
 * @param {Function} onClick - Handler for card click events
 * @param {Function} onViewDetails - Handler for view details button
 * @param {Function} onBook - Handler for book tickets button
 * @param {boolean} showActions - Whether to show action buttons (default: true)
 */
const EventCard = ({ event, onClick, onViewDetails, onBook, showActions = true }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // === HELPER FUNCTIONS ===
  
  /**
   * Get enhanced event image with multiple fallbacks
   * @returns {Object} Image data with src and onError handler
   */
  const getEventImage = () => {
    // Try multiple image sources from backend
    const possibleImages = [
      event.image_url,
      event.images?.[0],
      event.event_image,
      event.cover_image,
      event.thumbnail
    ].filter(Boolean);

    const primaryImage = possibleImages[0] || `https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=300&fit=crop`;
    
    return getImageWithFallback(primaryImage, 'event');
  };

  /**
   * Calculate available tickets
   * @returns {number} Number of available tickets
   */
  const getAvailableTickets = () => {
    const capacity = event.capacity || event.max_attendees || 0;
    const sold = event.sold_tickets || event.tickets_sold || 0;
    return Math.max(0, capacity - sold);
  };

  /**
   * Get event status based on dates and availability
   * @returns {Object} Status configuration
   */
  const getEventStatus = () => {
    const now = new Date();
    const eventDate = new Date(event.event_date || event.start_date);
    const availableTickets = getAvailableTickets();
    
    if (eventDate < now) {
      return {
        label: 'Event Ended',
        color: 'bg-gray-100 text-gray-600 border-gray-200',
        canBook: false
      };
    }
    
    if (availableTickets <= 0) {
      return {
        label: 'Sold Out',
        color: 'bg-red-100 text-red-600 border-red-200',
        canBook: false
      };
    }
    
    if (availableTickets <= 10) {
      return {
        label: `Only ${availableTickets} left`,
        color: 'bg-orange-100 text-orange-600 border-orange-200',
        canBook: true
      };
    }
    
    return {
      label: 'Available',
      color: 'bg-green-100 text-green-600 border-green-200',
      canBook: true
    };
  };

  /**
   * Format event duration
   * @returns {string} Formatted duration string
   */
  const getEventDuration = () => {
    if (event.duration) return event.duration;
    if (event.start_time && event.end_time) {
      return `${formatBookingTime(event.start_time)} - ${formatBookingTime(event.end_time)}`;
    }
    return 'Duration TBA';
  };

  /**
   * Get event category with icon
   * @returns {Object} Category with icon
   */
  const getEventCategory = () => {
    const category = event.category || event.event_type || 'General Event';
    const categoryIcons = {
      'concert': '🎵',
      'festival': '🎪',
      'workshop': '🛠️',
      'conference': '💼',
      'exhibition': '🖼️',
      'sports': '⚽',
      'party': '🎉',
      'networking': '🤝',
      'cultural': '🎭',
      'food': '🍽️'
    };
    
    const icon = categoryIcons[category.toLowerCase()] || '📅';
    return { category, icon };
  };

  /**
   * Handle booking action with role check
   */
  const handleBooking = (e) => {
    e.stopPropagation();
    
    if (!user) {
      navigate('/signin', { state: { from: `/events/${event._id || event.id}` } });
      return;
    }
    
    if (user.role !== 'tourist') {
      return; // Will show disabled state in UI
    }
    
    if (onBook) {
      onBook(event);
    } else {
      navigate(`/events/${event._id || event.id}`);
    }
  };

  // === COMPONENT DATA ===
  const imageData = getEventImage();
  const eventStatus = getEventStatus();
  const availableTickets = getAvailableTickets();
  const { category, icon } = getEventCategory();

  // === RENDER COMPONENT ===
  return (
    <div 
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group cursor-pointer"
      onClick={() => onClick && onClick(event)}
    >
      {/* === ENHANCED IMAGE SECTION === */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
        <img
          src={imageData.src}
          alt={event.title || event.event_name || 'Event'}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={imageData.onError}
        />
        
        {/* Gradient Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        
        {/* Event Category Badge */}
        <div className="absolute top-4 left-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 text-gray-800 shadow-lg border border-white/30 backdrop-blur-sm">
            <span className="mr-1.5">{icon}</span>
            {category}
          </span>
        </div>

        {/* Event Status Badge */}
        <div className="absolute top-4 right-4">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg backdrop-blur-sm border ${eventStatus.color}`}>
            {eventStatus.label}
          </span>
        </div>

        {/* Price Badge */}
        <div className="absolute bottom-4 left-4">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg border border-green-400/30 backdrop-blur-sm">
            <CurrencyDollarIcon className="w-4 h-4 mr-1" />
            {event.ticket_price ? `$${parseFloat(event.ticket_price).toFixed(2)}` : 'Free'}
          </span>
        </div>

        {/* Tickets Available Badge */}
        {availableTickets > 0 && (
          <div className="absolute bottom-4 right-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/90 text-white shadow-lg border border-blue-400/30 backdrop-blur-sm">
              <TicketIcon className="w-3 h-3 mr-1" />
              {availableTickets} left
            </span>
          </div>
        )}
      </div>

      {/* === ENHANCED CONTENT SECTION === */}
      <div className="p-6">
        {/* Event Header */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
            {event.title || event.event_name || 'Exciting Event'}
          </h3>
          {event.description && (
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          )}
        </div>

        {/* Event Manager Information */}
        {(event.event_manager_id || event.provider_name) && (
          <div className="flex items-center gap-3 mb-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white text-sm font-bold">
                {(event.event_manager_id?.name || event.provider_name || 'Organizer').charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-gray-900 text-sm">
                {event.event_manager_id?.organization_name || 
                 event.event_manager_id?.name || 
                 event.provider_name || 
                 'Event Organizer'}
              </div>
              <div className="flex items-center gap-3 mt-1">
                {event.location && (
                  <div className="flex items-center gap-1 text-xs text-gray-600">
                    <MapPinIcon className="w-3 h-3" />
                    {event.location}
                  </div>
                )}
                {event.event_manager_id?.rating && (
                  <div className="flex items-center gap-1">
                    <StarIconSolid className="w-3 h-3 text-yellow-400" />
                    <span className="text-xs font-semibold text-gray-700">
                      {event.event_manager_id.rating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Event Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <CalendarIcon className="w-4 h-4 text-purple-500" />
              <span className="text-xs text-gray-500">Event Date</span>
            </div>
            <div className="font-semibold text-gray-900 text-sm">
              {formatBookingDate(event.event_date || event.start_date)}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <ClockIcon className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-500">Duration</span>
            </div>
            <div className="font-semibold text-gray-900 text-sm">
              {getEventDuration()}
            </div>
          </div>

          {event.capacity && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <UserGroupIcon className="w-4 h-4 text-green-500" />
                <span className="text-xs text-gray-500">Capacity</span>
              </div>
              <div className="font-semibold text-gray-900 text-sm">
                {event.capacity} people
              </div>
            </div>
          )}

          {event.venue && (
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <BuildingOfficeIcon className="w-4 h-4 text-orange-500" />
                <span className="text-xs text-gray-500">Venue</span>
              </div>
              <div className="font-semibold text-gray-900 text-sm line-clamp-1">
                {event.venue}
              </div>
            </div>
          )}
        </div>

        {/* Event Features/Amenities */}
        {event.amenities && event.amenities.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <PhotoIcon className="w-4 h-4 text-indigo-500" />
              Event Features:
            </h4>
            <div className="flex flex-wrap gap-2">
              {event.amenities.slice(0, 3).map((amenity, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 text-xs font-medium bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 rounded-full border border-indigo-200"
                >
                  {amenity}
                </span>
              ))}
              {event.amenities.length > 3 && (
                <span className="inline-block px-2 py-1 text-xs font-medium bg-gradient-to-r from-orange-100 to-pink-100 text-orange-700 rounded-full border border-orange-200">
                  +{event.amenities.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Action Buttons */}
        {showActions && (
          <div className="flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetails) {
                  onViewDetails(event);
                } else {
                  navigate(`/events/${event._id || event.id}`);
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
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-300 shadow-md hover:shadow-lg"
              >
                <TicketIcon className="w-4 h-4" />
                Sign In to Book
              </button>
            ) : user.role !== 'tourist' ? (
              <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-200 rounded-lg cursor-not-allowed" title="Only tourists can book tickets">
                <ExclamationTriangleIcon className="w-4 h-4" />
                Not Available
              </div>
            ) : !eventStatus.canBook ? (
              <button
                disabled
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-500 bg-gray-200 rounded-lg cursor-not-allowed"
              >
                <TicketIcon className="w-4 h-4" />
                {eventStatus.label}
              </button>
            ) : (
              <button
                onClick={handleBooking}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg hover:from-purple-600 hover:to-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-300 shadow-md hover:shadow-lg"
              >
                <TicketIcon className="w-4 h-4" />
                Book Tickets
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;