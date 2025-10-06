import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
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
  const [eventTickets, setEventTickets] = useState([]);
  const [hasTickets, setHasTickets] = useState(false);
  
  useEffect(() => {
    fetchEventDetails();
  }, [eventId]);
  
  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      
      // Fetch event details
      const response = await api.eventManagement.getEventById(eventId);
      
      if (response.success) {
        const eventData = response.data;
        setEvent(eventData);
        
        // Fetch tickets for this event to check if they exist
        try {
          const ticketsResponse = await api.get(`/events/${eventId}/tickets`);
          if (ticketsResponse.success && ticketsResponse.data) {
            const tickets = ticketsResponse.data.tickets || [];
            setEventTickets(tickets);
            setHasTickets(tickets.length > 0);
            
            // Calculate available tickets from ticket data
            if (tickets.length > 0) {
              const totalAvailable = tickets.reduce((sum, ticket) => {
                const available = (ticket.quantity || 0) - (ticket.sold || 0);
                return sum + Math.max(0, available);
              }, 0);
              setAvailableTickets(totalAvailable);
            }
          } else {
            setHasTickets(false);
            setAvailableTickets(0);
          }
        } catch (ticketError) {
          console.log('No tickets found for this event:', ticketError);
          setHasTickets(false);
          setAvailableTickets(0);
        }
        
        // Fetch manager details
        const rawManager = eventData.manager_id || eventData.event_manager_id;
        const managerId = typeof rawManager === 'string' ? rawManager : (rawManager?._id || rawManager?.id);
        if (managerId) {
          const managerResponse = await api.search.getProviderDetails(managerId);
          if (managerResponse.success) {
            setManager(managerResponse.data);
          }
        }
        
        // Check if event is in user's favorites
        if (isAuthenticated) {
          // Implement this when you have a favorites API
          // const favResponse = await api.user.checkFavorite(eventId, 'event');
          // setIsFavorite(favResponse.data.isFavorite);
        }
      }
    } catch (error) {
      console.error('Error fetching event details:', error);
      toast.error('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };
  
  const handleTicketCountChange = (change) => {
    const newCount = ticketCount + change;
    if (newCount >= 1 && newCount <= 10 && newCount <= availableTickets) {
      setTicketCount(newCount);
    }
  };
  
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book tickets');
      navigate('/login', { state: { from: `/events/${eventId}` } });
      return;
    }
    
    try {
      const rawManager = event?.manager_id || event?.event_manager_id;
      const managerId = typeof rawManager === 'string' ? rawManager : (rawManager?._id || rawManager?.id);

      const cartItem = {
        itemId: event._id,
        itemType: 'event_ticket',
        providerId: managerId,
        providerName: manager?.name || 'Event Manager',
        name: event.title,
        price: event.ticket_price || 0,
        quantity: ticketCount,
        image_url: event.cover_image,
        description: event.description,
        ticket_type: 'general',
        event_date: event.event_date
      };
      
      const response = await api.cart.addToCart(cartItem);
      
      if (response.success) {
        toast.success(`${ticketCount} ticket${ticketCount > 1 ? 's' : ''} added to cart!`);
        // Optionally navigate to cart
        // navigate('/cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add tickets to cart');
    }
  };
  
  const handleBookNow = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book tickets');
      navigate('/login', { state: { from: `/events/${eventId}` } });
      return;
    }
    
    try {
      const bookingData = {
        event_id: event._id,
        number_of_tickets: ticketCount,
        ticket_type: 'general',
        contact_name: user?.name || '',
        contact_email: user?.email || '',
        contact_phone: user?.phone || '',
        special_requests: ''
      };
      
      // Use the correct event bookings endpoint
      const response = await api.post('/event-bookings/create', bookingData);
      
      if (response.data && response.data.success) {
        toast.success('Booking successful!');
        navigate('/bookings', { state: { bookingId: response.data.data.booking_id || response.data.data._id } });
      }
    } catch (error) {
      console.error('Error booking tickets:', error);
      toast.error('Failed to book tickets. Please try again.');
    }
  };
  
  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save favorites');
      return;
    }
    
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    
    // Implement API call when favorites functionality is available
    // try {
    //   await api.user.toggleFavorite(eventId, 'event');
    // } catch (error) {
    //   console.error('Error toggling favorite:', error);
    //   setIsFavorite(!isFavorite); // Revert on error
    // }
  };
  
  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }
  
  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Not Found</h2>
          <p className="text-gray-600 mb-6">The event you're looking for doesn't exist or has been removed.</p>
          <Link 
            to="/browse/events"
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Back Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back to Events
          </button>
        </div>
      </div>
      
      {/* Event Cover Image */}
      <div className="relative h-64 sm:h-80 md:h-96 bg-gray-300">
        {event.cover_image ? (
          <img
            src={event.cover_image}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-orange-400 to-red-500 flex items-center justify-center">
            <CalendarIcon className="h-20 w-20 text-white opacity-30" />
          </div>
        )}
        
        {/* Overlay with title */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
          <div className="max-w-7xl mx-auto">
            <div className="mb-2 flex items-center gap-2">
              <span className="px-3 py-1 bg-orange-500 text-white text-xs font-semibold rounded-full uppercase">
                {event.event_type || 'Event'}
              </span>
              <span className="px-3 py-1 bg-gray-700 text-white text-xs font-semibold rounded-full">
                ${event.ticket_price?.toFixed(2) || 'Free'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">{event.title}</h1>
          </div>
        </div>
      </div>
      
      {/* Event Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Key Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-full">
                    <CalendarIcon className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date & Time</p>
                    <p className="font-medium">{formatDate(event.event_date)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-full">
                    <MapPinIcon className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-medium">{event.location || 'Online Event'}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-full">
                    <TicketIcon className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Available Tickets</p>
                    <p className="font-medium">{availableTickets} remaining</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-full">
                    <ClockIcon className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-medium">{event.duration || '2 hours'}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Description */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About This Event</h2>
              <div className="prose max-w-none text-gray-700">
                <p>{event.description}</p>
              </div>
            </div>
            
            {/* What to Expect */}
            {event.what_to_expect && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">What to Expect</h2>
                <div className="prose max-w-none text-gray-700">
                  <p>{event.what_to_expect}</p>
                </div>
              </div>
            )}
            
            {/* Additional Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Additional Information</h2>
              
              <div className="space-y-4">
                {event.requirements && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Requirements</h3>
                    <p className="text-gray-700">{event.requirements}</p>
                  </div>
                )}
                
                {event.amenities && event.amenities.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Amenities</h3>
                    <div className="flex flex-wrap gap-2">
                      {event.amenities.map((amenity, index) => (
                        <span 
                          key={index} 
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {event.accessibility_info && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Accessibility</h3>
                    <p className="text-gray-700">{event.accessibility_info}</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Refund Policy */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start gap-3">
                <InformationCircleIcon className="h-6 w-6 text-gray-500 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900">Refund Policy</h3>
                  <p className="text-gray-700 text-sm">
                    {event.refund_policy || "Tickets can be refunded up to 24 hours before the event. No refunds after that."}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <div className="mb-6 pb-6 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">${event.ticket_price?.toFixed(2) || 'Free'}</h2>
                <p className="text-gray-600">{availableTickets} tickets remaining</p>
              </div>
              
              <div className="mb-6">
                <label className="block font-medium text-gray-700 mb-2">
                  Number of Tickets
                </label>
                <div className="flex items-center border border-gray-300 rounded-lg mb-4">
                  <button
                    onClick={() => handleTicketCountChange(-1)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-l-lg disabled:opacity-50"
                    disabled={ticketCount <= 1}
                  >
                    -
                  </button>
                  <div className="flex-1 text-center">{ticketCount}</div>
                  <button
                    onClick={() => handleTicketCountChange(1)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-r-lg disabled:opacity-50"
                    disabled={ticketCount >= 10 || ticketCount >= availableTickets}
                  >
                    +
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  Maximum 10 tickets per booking
                </p>
              </div>
              
              <div className="mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between mb-2">
                  <span>Ticket Price</span>
                  <span>${(event.ticket_price || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Tickets</span>
                  <span>x {ticketCount}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Service Fee</span>
                  <span>${(event.ticket_price * 0.05 * ticketCount).toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-4">
                  <span>Total</span>
                  <span>${((event.ticket_price || 0) * ticketCount * 1.05).toFixed(2)}</span>
                </div>
              </div>
              
              {/* Ticket Availability Message */}
              {!hasTickets ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <InformationCircleIcon className="h-5 w-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">Tickets Not Available Yet</p>
                      <p className="text-sm text-yellow-700 mt-1">
                        The event organizer hasn't created tickets for this event yet. Please check back later or contact the organizer for more information.
                      </p>
                    </div>
                  </div>
                </div>
              ) : availableTickets < 1 ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start">
                    <InformationCircleIcon className="h-5 w-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-red-800">Sold Out</p>
                      <p className="text-sm text-red-700 mt-1">
                        All tickets for this event have been sold out.
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="space-y-4">
                <button
                  onClick={handleAddToCart}
                  className={`w-full py-3 flex items-center justify-center gap-2 border-2 font-bold rounded-lg transition-colors ${
                    hasTickets && availableTickets >= 1
                      ? 'bg-white border-orange-500 text-orange-500 hover:bg-orange-50'
                      : 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed'
                  }`}
                  disabled={!hasTickets || availableTickets < 1}
                >
                  <ShoppingCartIcon className="h-5 w-5" />
                  Add to Cart
                </button>
                
                <button
                  onClick={handleBookNow}
                  className={`w-full py-3 flex items-center justify-center gap-2 font-bold rounded-lg transition-colors ${
                    hasTickets && availableTickets >= 1
                      ? 'bg-orange-500 text-white hover:bg-orange-600'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  disabled={!hasTickets || availableTickets < 1}
                >
                  <TicketIcon className="h-5 w-5" />
                  {!hasTickets ? 'Tickets Not Available' : availableTickets < 1 ? 'Sold Out' : 'Book Now'}
                </button>
              </div>
              
              <div className="flex justify-center mt-6">
                <button
                  onClick={handleToggleFavorite}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                >
                  {isFavorite ? (
                    <HeartIconSolid className="h-5 w-5 text-red-500" />
                  ) : (
                    <HeartIcon className="h-5 w-5" />
                  )}
                  <span>{isFavorite ? 'Saved' : 'Save for later'}</span>
                </button>
              </div>
            </div>
            
            {/* Organizer Info */}
            {manager && (
              <div className="bg-white rounded-lg shadow p-6 mt-6">
                <h3 className="font-bold text-gray-900 mb-4">Event Organizer</h3>
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={manager.profile_picture || 'https://via.placeholder.com/60?text=EM'}
                    alt={manager.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900">{manager.name}</h4>
                    <p className="text-sm text-gray-600">Event Manager</p>
                  </div>
                </div>
                <Link
                  to={`/providers/${manager.id || manager._id}`}
                  className="text-orange-500 hover:text-orange-600 font-medium text-sm"
                >
                  View organizer profile
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
