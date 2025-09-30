import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  CalendarIcon,
  MapPinIcon,
  TicketIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { searchAPI, eventBookingAPI } from '../../services/api';

const EventsBrowsePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    event_type: '',
    date_from: '',
    date_to: '',
    price_range: '',
    sort_by: 'date',
    min_rating: ''
  });

  const [bookingForm, setBookingForm] = useState({
    number_of_tickets: 1,
    special_requests: ''
  });

  useEffect(() => {
    fetchEventProviders();
  }, [filters]);

  const fetchEventProviders = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.searchProviders({
        provider_type: 'event_manager',
        ...filters
      });
      
      if (response.success) {
        setProviders(response.data.providers || []);
        // Fetch events from all providers
        fetchAllEvents(response.data.providers || []);
      }
    } catch (error) {
      console.error('Error fetching event managers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllEvents = async (providersList) => {
    try {
      const allEvents = [];
      for (const provider of providersList) {
        try {
          const response = await searchAPI.getProviderItems(provider.id, {
            type: 'event'
          });
          if (response.success && response.data.items) {
            const eventsWithProvider = response.data.items.map(event => ({
              ...event,
              provider_id: provider.id,
              provider_name: provider.roles?.event_manager?.organization_name || provider.name
            }));
            allEvents.push(...eventsWithProvider);
          }
        } catch (err) {
          console.error(`Error fetching events for provider ${provider.id}:`, err);
        }
      }
      setEvents(allEvents);
    } catch (error) {
      console.error('Error fetching all events:', error);
    }
  };

  const handleBookEvent = (event) => {
    setSelectedEvent(event);
    setShowBookingModal(true);
  };

  const handleSubmitBooking = async () => {
    if (!selectedEvent) return;

    try {
      const bookingData = {
        event_id: selectedEvent.id,
        provider_id: selectedEvent.provider_id,
        number_of_tickets: parseInt(bookingForm.number_of_tickets),
        booking_date: new Date().toISOString(),
        special_requests: bookingForm.special_requests
      };

      const response = await eventBookingAPI.createBooking(bookingData);
      
      if (response.success) {
        alert(`Event booked successfully! Booking ID: ${response.data.booking.booking_number}`);
        setShowBookingModal(false);
        setBookingForm({ number_of_tickets: 1, special_requests: '' });
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert(error.message || 'Failed to book event');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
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

  const getEventTypeIcon = (type) => {
    const icons = {
      concert: '🎵',
      conference: '🎤',
      workshop: '🛠️',
      festival: '🎉',
      sports: '⚽',
      exhibition: '🎨',
      default: '🎪'
    };
    return icons[type] || icons.default;
  };

  const filteredEvents = events.filter(event => {
    if (filters.event_type && event.type !== filters.event_type) return false;
    if (filters.date_from && new Date(event.start_date) < new Date(filters.date_from)) return false;
    if (filters.date_to && new Date(event.start_date) > new Date(filters.date_to)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">🎉 Browse Events & Activities</h1>
          <p className="text-lg opacity-90">
            Discover amazing events, concerts, workshops and more
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
                value={filters.search_query}
                onChange={(e) => setFilters({...filters, search_query: e.target.value})}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Location */}
            <div className="relative">
              <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter location..."
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Event Type */}
            <select
              value={filters.event_type}
              onChange={(e) => setFilters({...filters, event_type: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="">All Event Types</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="workshop">Workshop</option>
              <option value="festival">Festival</option>
              <option value="sports">Sports</option>
              <option value="exhibition">Exhibition</option>
            </select>
          </div>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-purple-600 hover:text-purple-700"
          >
            <FunnelIcon className="w-5 h-5" />
            {showFilters ? 'Hide' : 'Show'} Advanced Filters
          </button>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium mb-2">Date From</label>
                <input
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => setFilters({...filters, date_from: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Date To</label>
                <input
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => setFilters({...filters, date_to: e.target.value})}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <div className="flex gap-2">
                  {['$', '$$', '$$$'].map((range, idx) => (
                    <button
                      key={range}
                      onClick={() => setFilters({...filters, price_range: ['low', 'medium', 'high'][idx]})}
                      className={`px-4 py-2 rounded-lg border ${
                        filters.price_range === ['low', 'medium', 'high'][idx]
                          ? 'bg-purple-500 text-white'
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Min Rating</label>
                <div className="flex gap-2">
                  {[3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFilters({...filters, min_rating: rating.toString()})}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg border ${
                        filters.min_rating === rating.toString()
                          ? 'bg-purple-500 text-white'
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      <StarIcon className="w-4 h-4" />
                      {rating}+
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="h-48 bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                  <span className="text-6xl">{getEventTypeIcon(event.type)}</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{event.name}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {event.description || 'An exciting event you won\'t want to miss!'}
                  </p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarIcon className="w-4 h-4" />
                      <span>{event.start_date ? formatDate(event.start_date) : 'TBA'}</span>
                    </div>
                    
                    {event.start_date && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <ClockIcon className="w-4 h-4" />
                        <span>{formatTime(event.start_date)}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span className="truncate">{event.location || 'Location TBA'}</span>
                    </div>

                    {event.ticket_price && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <TicketIcon className="w-4 h-4" />
                        <span className="font-semibold text-purple-600">
                          ${event.ticket_price?.toFixed(2)} per ticket
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full capitalize">
                      {event.type || 'Event'}
                    </span>
                    <span className="text-xs text-gray-500">
                      by {event.provider_name}
                    </span>
                  </div>

                  <button
                    onClick={() => handleBookEvent(event)}
                    className="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No events found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <span>{getEventTypeIcon(selectedEvent.type)}</span>
                  Book Event
                </h2>
                <p className="text-gray-600 mt-1">{selectedEvent.name}</p>
              </div>
              <button
                onClick={() => {
                  setShowBookingModal(false);
                  setBookingForm({ number_of_tickets: 1, special_requests: '' });
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Event Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">Event Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium">
                      {selectedEvent.start_date ? formatDate(selectedEvent.start_date) : 'TBA'}
                    </span>
                  </div>
                  {selectedEvent.start_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time:</span>
                      <span className="font-medium">{formatTime(selectedEvent.start_date)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium">{selectedEvent.location || 'TBA'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price per ticket:</span>
                    <span className="font-semibold text-purple-600">
                      ${selectedEvent.ticket_price?.toFixed(2) || '0.00'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div>
                <label className="block text-sm font-medium mb-2">Number of Tickets</label>
                <input
                  type="number"
                  min="1"
                  value={bookingForm.number_of_tickets}
                  onChange={(e) => setBookingForm({...bookingForm, number_of_tickets: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Special Requests (Optional)</label>
                <textarea
                  value={bookingForm.special_requests}
                  onChange={(e) => setBookingForm({...bookingForm, special_requests: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  rows="3"
                  placeholder="Any special requirements or questions..."
                />
              </div>

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-purple-600">
                    ${((selectedEvent.ticket_price || 0) * parseInt(bookingForm.number_of_tickets || 1)).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowBookingModal(false);
                    setBookingForm({ number_of_tickets: 1, special_requests: '' });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitBooking}
                  className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsBrowsePage;
