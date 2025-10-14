import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import StartChatButton from '../../components/Chat/StartChatButton';
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  CalendarIcon,
  MapPinIcon,
  TicketIcon,
  UserGroupIcon,
  ClockIcon,
  ChevronRightIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

const EventsBrowsePage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [eventManagers, setEventManagers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    location: '',
    eventType: '',
    dateFrom: '',
    dateTo: '',
    priceRange: '',
    minRating: ''
  });
  const [cartCount, setCartCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  // Adding missing state variables
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({ number_of_tickets: 1, special_requests: '' });

  // Event types for filtering
  const eventTypes = [
    'All Types',
    'Concert',
    'Festival',
    'Workshop',
    'Conference',
    'Exhibition',
    'Sports',
    'Party',
    'Networking',
    'Cultural',
    'Food & Drink'
  ];

  // Price ranges for filtering
  const priceRanges = [
    { label: 'Any Price', value: '' },
    { label: 'Free', value: 'free' },
    { label: 'Under $25', value: '0-25' },
    { label: '$25 - $50', value: '25-50' },
    { label: '$50 - $100', value: '50-100' },
    { label: '$100+', value: '100-9999' }
  ];

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      // Create query parameters properly
      const params = {};

      if (filters.location) params.location = filters.location;
      if (filters.eventType) params.category = filters.eventType;
      if (filters.dateFrom) params.date_from = filters.dateFrom;
      if (filters.dateTo) params.date_to = filters.dateTo;
      if (filters.priceRange) {
        const [min, max] = filters.priceRange.split('-');
        if (min) params.price_min = min;
        if (max) params.price_max = max;
      }
      if (filters.minRating) params.min_rating = filters.minRating;

      // Use the public events endpoint with proper query parameters
      const response = await api.get('/public/events', { params });

      if (response.success) {
        const eventsData = response.data.events || [];
        const formattedEvents = eventsData.map(event => ({
          ...event,
          id: event._id,
          provider_id: event.event_manager_id?._id || event.event_manager_id,
          provider_name: event.event_manager_id?.name || event.event_manager_id?.roles?.event_manager?.organization_name || 'Event Organizer',
          start_date: event.event_date,
          type: event.category || event.event_type || 'event'
        }));

        // Apply client-side filtering
        const filteredEvents = applyFilters(formattedEvents);
        setEvents(filteredEvents);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters to events
  const applyFilters = (eventsList) => {
    return eventsList.filter(event => {
      // Filter by search query if provided
      if (searchQuery &&
        !event.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !event.description?.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Filter by event type
      if (filters.eventType && filters.eventType !== 'all' &&
        event.event_type?.toLowerCase() !== filters.eventType.toLowerCase()) {
        return false;
      }

      // Filter by date range
      if (filters.dateFrom) {
        const eventDate = new Date(event.event_date);
        const fromDate = new Date(filters.dateFrom);
        if (eventDate < fromDate) return false;
      }

      if (filters.dateTo) {
        const eventDate = new Date(event.event_date);
        const toDate = new Date(filters.dateTo);
        if (eventDate > toDate) return false;
      }

      // Filter by price range
      if (filters.priceRange) {
        const [min, max] = filters.priceRange.split('-').map(Number);
        const eventPrice = event.ticket_price || 0;

        if (filters.priceRange === 'free') {
          if (eventPrice > 0) return false;
        } else {
          if (eventPrice < min || eventPrice > max) return false;
        }
      }

      return true;
    });
  };

  const handleBookEvent = (event) => {
    // Navigate to the event booking page with the event data
    navigate('/booking/event', {
      state: {
        event: event,
        provider: {
          _id: event.provider_id,
          name: event.provider_name,
          roles: { event_manager: { organization_name: event.provider_name } }
        }
      }
    });
  };

  const createBooking = async (bookingData) => {
    try {
      const response = await api.eventBooking.createBooking(bookingData);
      if (response.success) {
        toast.success(`Event booked successfully! Booking ID: ${response.data.booking?.booking_number || response.data.booking?._id}`);
        setShowBookingModal(false);
        setBookingForm({ number_of_tickets: 1, special_requests: '' });
        navigate('/tourist/bookings');
      }
    } catch (error) {
      toast.error('Failed to book event: ' + (error.message || 'Unknown error'));
      console.error('Error booking event:', error);
    }
  };

  const fetchCartCount = async () => {
    try {
      const response = await api.cart.getCartCount();
      if (response.success) {
        setCartCount(response.data.count || 0);
      }
    } catch (error) {
      console.error('Error fetching cart count:', error);
      // Don't show error toast for this
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  const resetFilters = () => {
    setFilters({
      location: '',
      eventType: '',
      dateFrom: '',
      dateTo: '',
      priceRange: '',
      minRating: ''
    });
    setSearchQuery('');
  };

  const viewEventDetails = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Handle category selection from the category grid
  const handleCategorySelect = (category) => {
    handleFilterChange('eventType', category.toLowerCase());
    fetchEvents(); // Use fetchEvents instead of fetchEventProviders
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div

        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1582095390960-e562b10f7cb8?q=80&w=1634&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          //https://images.unsplash.com/photo-1472224371017-08207f84aaae?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D
          color: 'white',
          fontFamily: 'revert-layer'
        }}
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Discover Events & Activities</h1>
          <p className="text-xl mb-8 max-w-3xl">Find and book the best events, concerts, workshops and activities in your area.</p>

          <div className="flex flex-col sm:flex-row gap-4 mt-7">
            <div className="relative flex-grow">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events, workshops, concerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-3 w-full rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-400 focus:outline-none"
              />
            </div>

            <button
              onClick={handleSearch}
              className="bg-white text-orange-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Search
            </button>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-white text-orange-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              <AdjustmentsHorizontalIcon className="h-5 w-5" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      {showFilters && (
        <div className="bg-white shadow-md py-6 px-4 sm:px-6 lg:px-8 mb-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="City, venue, area"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
                <select
                  value={filters.eventType}
                  onChange={(e) => handleFilterChange('eventType', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                >
                  <option value="">All Types</option>
                  {eventTypes.slice(1).map((type) => (
                    <option key={type} value={type.toLowerCase()}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                  min={filters.dateFrom}
                  className="w-full px-3 py-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                <select
                  value={filters.priceRange}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                >
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Rating</label>
                <select
                  value={filters.minRating}
                  onChange={(e) => handleFilterChange('minRating', e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-orange-500 focus:outline-none"
                >
                  <option value="">Any Rating</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-4">
              <button
                onClick={resetFilters}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Reset Filters
              </button>

              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Cards Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-lg p-8 text-center shadow-sm">
            <CalendarIcon className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No events found</h2>
            <p className="text-gray-600 mb-6">
              We couldn't find any events matching your criteria. Try adjusting your filters or search terms.
            </p>
            <button
              onClick={resetFilters}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">
              {events.length} Events Available
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {events.map((event) => {
                const availableTickets = event.capacity - event.sold_tickets;
                const isFullyBooked = availableTickets <= 0;
                const isEventActive = event.is_active && event.status === 'published';

                return (
                  <div
                    key={event._id}
                    className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
                  >
                    {/* Event Image */}
                    <div className="relative h-48">
                      <img
                        src={event.cover_image || 'https://via.placeholder.com/400x200?text=Event+Image'}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />

                      {/* Price Badge */}
                      <div className="absolute top-0 right-0 bg-orange-500 text-white px-3 py-1 m-2 rounded-full text-sm font-medium">
                        {event.is_free ? 'Free' : `$${event.ticket_price?.toFixed(2) || '0.00'}`}
                      </div>

                      {/* Status Badges */}
                      <div className="absolute top-0 left-0 p-2">
                        {!isEventActive && (
                          <span className="bg-red-500 text-white px-2 py-1 rounded text-xs font-medium">
                            Inactive
                          </span>
                        )}
                        {isFullyBooked && (
                          <span className="bg-gray-500 text-white px-2 py-1 rounded text-xs font-medium mt-1">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Event Content */}
                    <div className="p-4">
                      {/* Date and Time */}
                      <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{formatDate(event.event_date)}</span>
                        {event.start_time && (
                          <span className="ml-2">• {event.start_time}</span>
                        )}
                      </div>

                      {/* Event Title */}
                      <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">
                        {event.title}
                      </h3>

                      {/* Location */}
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <MapPinIcon className="w-4 h-4 flex-shrink-0" />
                        <span className="line-clamp-1">
                          {event.venue_name ? `${event.venue_name}, ${event.location}` : event.location || 'Online'}
                        </span>
                      </div>

                      {/* Event Type */}
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                        <span className="px-2 py-1 bg-gray-100 rounded-full text-xs font-medium capitalize">
                          {event.event_type}
                        </span>
                        {event.is_virtual && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                            Virtual
                          </span>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {event.description}
                      </p>

                      {/* Event Stats */}
                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-1">
                          <UserGroupIcon className="w-4 h-4" />
                          <span>{event.sold_tickets || 0}/{event.capacity} registered</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-500">★</span>
                          <span>{event.reviews?.average_rating || 0} ({event.reviews?.count || 0})</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => viewEventDetails(event._id)}
                          className="flex-1 flex items-center justify-center gap-1 text-sm text-orange-600 font-medium hover:text-orange-700 px-3 py-2 border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors"
                        >
                          <EyeIcon className="w-4 h-4" />
                          View
                        </button>
                        <button
                          onClick={() => handleBookEvent(event)}
                          disabled={!isEventActive || isFullyBooked}
                          className={`flex-1 px-3 py-2 text-sm rounded-lg transition-colors ${!isEventActive || isFullyBooked
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-orange-500 text-white hover:bg-orange-600'
                            }`}
                        >
                          {!isEventActive ? 'Inactive' : isFullyBooked ? 'Sold Out' : 'Book Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Featured Categories Section */}
      <div className="bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Browse by Category</h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {eventTypes.slice(1).map((type) => (
              <button
                key={type}
                onClick={() => handleCategorySelect(type)}
                className="bg-white rounded-lg p-4 text-center shadow-sm hover:shadow-md transition-shadow flex flex-col items-center"
              >
                <div className="p-3 bg-orange-100 rounded-full mb-3">
                  <CalendarIcon className="h-6 w-6 text-orange-600" />
                </div>
                <span className="text-gray-900 font-medium">{type}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Events Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg text-white p-8 shadow-lg flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0 md:mr-6">
            <h3 className="text-2xl font-bold mb-2">Looking for something to do this weekend?</h3>
            <p className="text-lg opacity-90">Explore our curated selection of weekend events!</p>
          </div>
          <Link
            to="/browse/events?date=weekend"
            className="px-6 py-3 bg-white text-blue-600 rounded-lg font-medium hover:bg-gray-100 transition-colors whitespace-nowrap"
          >
            View Weekend Events
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EventsBrowsePage;

