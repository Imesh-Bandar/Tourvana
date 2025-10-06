import React from 'react';
import { useNavigate } from 'react-router-dom';
import BookingButton from '../Booking/BookingButton';
import { 
  CalendarIcon, 
  MapPinIcon, 
  UsersIcon, 
  TicketIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

/**
 * Event Card Component
 * Displays an event with booking functionality
 * 
 * Props:
 * - event: Event data
 * - showBookingButton: Whether to show booking button (default: true)
 */
const EventCard = ({ event, showBookingButton = true }) => {
  const navigate = useNavigate();

  const availableSpots = event.capacity - (event.registered_count || 0);
  const isSoldOut = availableSpots <= 0;
  const isAlmostSoldOut = availableSpots <= 10 && availableSpots > 0;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewDetails = () => {
    navigate(`/events/${event._id}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Image */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={event.image_url || event.images?.[0] || 'https://via.placeholder.com/400x350?text=Event'}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x350?text=Event';
          }}
        />
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {event.is_featured && (
            <span className="px-3 py-1 bg-yellow-500 text-white text-sm font-semibold rounded-full shadow-lg inline-flex items-center gap-1">
              ⭐ Featured
            </span>
          )}
          {event.category && (
            <span className="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full shadow-lg capitalize">
              {event.category}
            </span>
          )}
        </div>

        {/* Availability Badge */}
        <div className="absolute top-4 right-4">
          {isSoldOut ? (
            <span className="px-3 py-1 bg-red-500 text-white text-sm font-semibold rounded-full shadow-lg">
              Sold Out
            </span>
          ) : isAlmostSoldOut ? (
            <span className="px-3 py-1 bg-orange-500 text-white text-sm font-semibold rounded-full shadow-lg animate-pulse">
              Only {availableSpots} left!
            </span>
          ) : (
            <span className="px-3 py-1 bg-green-500 text-white text-sm font-semibold rounded-full shadow-lg">
              Available
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
          {event.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 h-10">
          {event.description}
        </p>

        {/* Event Details */}
        <div className="space-y-2 mb-4">
          <div className="flex items-start text-sm text-gray-600">
            <CalendarIcon className="w-4 h-4 mr-2 mt-0.5 text-gray-400 flex-shrink-0" />
            <div>
              <div className="font-medium">{formatDate(event.event_date)}</div>
              <div className="text-xs text-gray-500">
                {formatTime(event.start_time)} - {formatTime(event.end_time)}
              </div>
            </div>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <MapPinIcon className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <TicketIcon className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
            <span>{availableSpots} / {event.capacity} tickets available</span>
          </div>
        </div>

        {/* Tags */}
        {event.tags && event.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {event.tags.slice(0, 4).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Price and Action */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
          <div>
            <p className="text-sm text-gray-500">Ticket Price</p>
            <p className="text-2xl font-bold text-pink-600">
              {event.price === 0 ? 'Free' : `$${parseFloat(event.price).toFixed(2)}`}
            </p>
          </div>
          
          {showBookingButton && (
            <div className="flex gap-2">
              <button
                onClick={handleViewDetails}
                className="px-4 py-2 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-colors"
              >
                Details
              </button>
              <BookingButton
                serviceType="event_ticket"
                serviceData={event}
                providerId={event.organizer_id?._id || event.organizer_id}
                disabled={isSoldOut || !event.is_active}
                size="md"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCard;
