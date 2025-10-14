import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import StartChatButton from '../../components/Chat/StartChatButton';
import {
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  TicketIcon,
  ClockIcon,
  ArrowLeftIcon,
  ShareIcon,
  HeartIcon,
  InformationCircleIcon,
  ShoppingCartIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';

const EventDetailsPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);

  const [event, setEvent] = useState(null);
  const [manager, setManager] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ticketCount, setTicketCount] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [availableTickets, setAvailableTickets] = useState(0);

  useEffect(() => {
    fetchEventDetails();
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const response = await api.eventManagement.getEventById(eventId);
      if (response.success) {
        setEvent(response.data);
        setAvailableTickets(response.data.capacity - response.data.sold_tickets);
        if (response.data.manager_id) {
          setManager(response.data.manager_id);
        }
      } else {
        toast.error('Failed to load event details');
        navigate('/events');
      }
    } catch (error) {
      console.error('Error fetching event details:', error);
      toast.error('Failed to load event details');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleTicketCountChange = (change) => {
    const newCount = ticketCount + change;
    if (newCount >= 1 && newCount <= availableTickets) {
      setTicketCount(newCount);
    }
  };

  const handleBookNow = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to book events');
      navigate('/login');
      return;
    }

    if (user.primary_role !== 'tourist') {
      toast.error('Only tourists can book events');
      return;
    }

    navigate('/booking/event', {
      state: {
        event: event,
        provider: manager
      }
    });
  };

  const handleToggleFavorite = async () => {
    // TODO: Implement favorite functionality
    setIsFavorite(!isFavorite);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return timeString;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
          <p className="text-gray-600 mb-6">The event you're looking for doesn't exist.</p>
          <Link
            to="/events"
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const isEventActive = event.is_active && event.status === 'published';
  const isFullyBooked = availableTickets <= 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Back
            </button>
            <div className="flex items-center gap-4">
              <button
                onClick={handleToggleFavorite}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                {isFavorite ? (
                  <HeartIconSolid className="w-6 h-6 text-red-500" />
                ) : (
                  <HeartIcon className="w-6 h-6" />
                )}
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                <ShareIcon className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Event Image */}
            <div className="relative mb-6">
              <img
                src={event.cover_image || 'https://via.placeholder.com/800x400?text=Event+Image'}
                alt={event.title}
                className="w-full h-64 md:h-80 object-cover rounded-lg"
              />
              <div className="absolute top-4 right-4">
                <div className="bg-orange-500 text-white px-4 py-2 rounded-full text-lg font-bold">
                  {event.is_free ? 'Free' : `$${event.ticket_price?.toFixed(2) || '0.00'}`}
                </div>
              </div>
            </div>

            {/* Event Info */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.title}</h1>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <CalendarIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{formatDate(event.event_date)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <ClockIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Time</p>
                    <p className="font-medium">
                      {formatTime(event.start_time)}
                      {event.end_time && ` - ${formatTime(event.end_time)}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPinIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium">
                      {event.venue_name ? `${event.venue_name}, ${event.location}` : event.location}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <UserGroupIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Capacity</p>
                    <p className="font-medium">{event.sold_tickets || 0}/{event.capacity} registered</p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">About this event</h3>
                <p className="text-gray-600 leading-relaxed">{event.description}</p>
              </div>

              {/* Event Details */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Event Type</h4>
                  <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium capitalize">
                    {event.event_type}
                  </span>
                </div>

                {event.requirements && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Requirements</h4>
                    <p className="text-gray-600">{event.requirements}</p>
                  </div>
                )}

                {event.age_restrictions && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Age Restrictions</h4>
                    <p className="text-gray-600">{event.age_restrictions}</p>
                  </div>
                )}

                {event.cancellation_policy && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Cancellation Policy</h4>
                    <p className="text-gray-600">{event.cancellation_policy}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Book Tickets</h3>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Price per ticket</span>
                  <span className="font-bold text-lg">
                    {event.is_free ? 'Free' : `$${event.ticket_price?.toFixed(2) || '0.00'}`}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Available tickets</span>
                  <span className="font-medium">{availableTickets}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Quantity</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTicketCountChange(-1)}
                      disabled={ticketCount <= 1}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-medium">{ticketCount}</span>
                    <button
                      onClick={() => handleTicketCountChange(1)}
                      disabled={ticketCount >= availableTickets}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span>
                      {event.is_free ? 'Free' : `$${(event.ticket_price * ticketCount)?.toFixed(2) || '0.00'}`}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleBookNow}
                disabled={!isEventActive || isFullyBooked}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${!isEventActive || isFullyBooked
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-orange-500 text-white hover:bg-orange-600'
                  }`}
              >
                {!isEventActive ? 'Event Inactive' : isFullyBooked ? 'Sold Out' : 'Book Now'}
              </button>

              {!isEventActive && (
                <p className="text-sm text-red-600 mt-2 text-center">
                  This event is not currently available for booking
                </p>
              )}

              {isFullyBooked && (
                <p className="text-sm text-gray-600 mt-2 text-center">
                  All tickets have been sold
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
