import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchAPI, eventBookingAPI } from '../../services/api';
import {
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  MapPinIcon,
  StarIcon,
  UserGroupIcon,
  ClockIcon,
  TicketIcon
} from '@heroicons/react/24/outline';

const EventsBrowsePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    event_type: '',
    date_from: '',
    date_to: '',
    price_range: '',
    category: ''
  });

  const [bookingData, setBookingData] = useState({
    number_of_tickets: 1,
    attendee_names: [''],
    special_requests: ''
  });

  useEffect(() => {
    fetchEvents();
  }, [filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      
      // For now, we'll create sample events since the API might not have events CRUD
      const sampleEvents = [
        {
          _id: '1',
          title: 'Summer Music Festival',
          description: 'Join us for an amazing outdoor music festival featuring local and international artists.',
          event_type: 'Music',
          category: 'Entertainment',
          start_date: '2024-07-15',
          end_date: '2024-07-17',
          start_time: '18:00',
          end_time: '23:00',
          location: 'Central Park, New York',
          venue: 'Main Stage Area',
          ticket_price: 75.00,
          max_attendees: 5000,
          available_tickets: 2500,
          image: '/api/placeholder/400/250',
          organizer: {
            name: 'Event Masters Inc.',
            rating: 4.8,
            contact: 'info@eventmasters.com'
          },
          features: ['Live Music', 'Food Trucks', 'VIP Area', 'Parking Available']
        },
        {
          _id: '2',
          title: 'Tech Conference 2024',
          description: 'Annual technology conference featuring the latest innovations and industry leaders.',
          event_type: 'Conference',
          category: 'Business',
          start_date: '2024-08-20',
          end_date: '2024-08-22',
          start_time: '09:00',
          end_time: '17:00',
          location: 'Convention Center, San Francisco',
          venue: 'Hall A & B',
          ticket_price: 299.00,
          max_attendees: 1000,
          available_tickets: 450,
          image: '/api/placeholder/400/250',
          organizer: {
            name: 'TechEvents Pro',
            rating: 4.9,
            contact: 'contact@techevents.com'
          },
          features: ['Keynote Speakers', 'Networking', 'Lunch Included', 'Certificate']
        },
        {
          _id: '3',
          title: 'Food & Wine Festival',
          description: 'Taste the best local cuisine and wines from renowned chefs and wineries.',
          event_type: 'Food',
          category: 'Culinary',
          start_date: '2024-09-10',
          end_date: '2024-09-12',
          start_time: '12:00',
          end_time: '22:00',
          location: 'Waterfront District, Seattle',
          venue: 'Pier 70',
          ticket_price: 125.00,
          max_attendees: 2000,
          available_tickets: 800,
          image: '/api/placeholder/400/250',
          organizer: {
            name: 'Culinary Experiences LLC',
            rating: 4.7,
            contact: 'hello@culinaryexp.com'
          },
          features: ['Wine Tasting', 'Chef Demos', 'Live Entertainment', 'Take-home Goodies']
        }
      ];

      setEvents(sampleEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleBookEvent = (event) => {
    setSelectedEvent(event);
    setBookingData({
      number_of_tickets: 1,
      attendee_names: [''],
      special_requests: ''
    });
    setShowBookingModal(true);
  };

  const updateAttendeeNames = (index, name) => {
    setBookingData(prev => ({
      ...prev,
      attendee_names: prev.attendee_names.map((n, i) => i === index ? name : n)
    }));
  };

  const updateTicketCount = (count) => {
    const names = Array(count).fill('').map((_, i) => 
      bookingData.attendee_names[i] || ''
    );
    setBookingData(prev => ({
      ...prev,
      number_of_tickets: count,
      attendee_names: names
    }));
  };

  const submitBooking = async () => {
    if (!selectedEvent) return;

    try {
      const booking = {
        event_id: selectedEvent._id,
        number_of_tickets: bookingData.number_of_tickets,
        total_amount: selectedEvent.ticket_price * bookingData.number_of_tickets,
        attendee_names: bookingData.attendee_names.filter(name => name.trim()),
        special_requests: bookingData.special_requests,
        booking_date: selectedEvent.start_date,
        event_details: {
          title: selectedEvent.title,
          venue: selectedEvent.venue,
          start_time: selectedEvent.start_time
        }
      };

      const response = await eventBookingAPI.createBooking(booking);
      
      if (response.success) {
        alert('Event booking successful!');
        setShowBookingModal(false);
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Error booking event:', error);
      alert('Failed to book event. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredEvents = events.filter(event => {
    if (filters.search_query && !event.title.toLowerCase().includes(filters.search_query.toLowerCase()) &&
        !event.description.toLowerCase().includes(filters.search_query.toLowerCase())) {
      return false;
    }
    if (filters.location && !event.location.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }
    if (filters.event_type && event.event_type !== filters.event_type) {
      return false;
    }
    if (filters.category && event.category !== filters.category) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Browse Events</h1>
          <p className="text-gray-600 mt-1">Discover amazing events happening near you</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={filters.search_query}
                  onChange={(e) => handleFilterChange('search_query', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input
                type="text"
                placeholder="Enter location"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
              <select
                value={filters.event_type}
                onChange={(e) => handleFilterChange('event_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Types</option>
                <option value="Music">Music</option>
                <option value="Conference">Conference</option>
                <option value="Food">Food</option>
                <option value="Sports">Sports</option>
                <option value="Arts">Arts</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">All Categories</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Business">Business</option>
                <option value="Culinary">Culinary</option>
                <option value="Educational">Educational</option>
                <option value="Sports">Sports</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date From</label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarDaysIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Events Found</h3>
              <p className="text-gray-500">Try adjusting your search filters</p>
            </div>
          ) : (
            filteredEvents.map((event) => (
              <div key={event._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">{event.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs">
                          {event.event_type}
                        </span>
                        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                          {event.category}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-orange-600">${event.ticket_price}</p>
                      <p className="text-xs text-gray-500">per ticket</p>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <CalendarDaysIcon className="w-4 h-4" />
                      <span>{formatDate(event.start_date)}</span>
                      {event.end_date !== event.start_date && (
                        <span>- {formatDate(event.end_date)}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <ClockIcon className="w-4 h-4" />
                      <span>{event.start_time} - {event.end_time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <TicketIcon className="w-4 h-4" />
                      <span>{event.available_tickets} tickets available</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-gray-600">{event.organizer.rating}</span>
                      <span className="text-sm text-gray-500">• {event.organizer.name}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {event.features.slice(0, 3).map((feature, index) => (
                      <span key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        {feature}
                      </span>
                    ))}
                    {event.features.length > 3 && (
                      <span className="text-xs text-gray-500">+{event.features.length - 3} more</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleBookEvent(event)}
                    disabled={event.available_tickets === 0}
                    className={`w-full py-2 px-4 rounded-lg font-medium ${
                      event.available_tickets > 0
                        ? 'bg-orange-500 text-white hover:bg-orange-600'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {event.available_tickets > 0 ? 'Book Now' : 'Sold Out'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedEvent.title}</h2>
                  <p className="text-gray-600">{formatDate(selectedEvent.start_date)}</p>
                </div>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Tickets
                  </label>
                  <select
                    value={bookingData.number_of_tickets}
                    onChange={(e) => updateTicketCount(parseInt(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    {[...Array(Math.min(10, selectedEvent.available_tickets))].map((_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} ticket{i > 0 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Attendee Names
                  </label>
                  {bookingData.attendee_names.map((name, index) => (
                    <input
                      key={index}
                      type="text"
                      placeholder={`Attendee ${index + 1} name`}
                      value={name}
                      onChange={(e) => updateAttendeeNames(index, e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 mb-2"
                      required
                    />
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Requests (Optional)
                  </label>
                  <textarea
                    value={bookingData.special_requests}
                    onChange={(e) => setBookingData(prev => ({...prev, special_requests: e.target.value}))}
                    placeholder="Any special requirements or requests..."
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium">Total Amount:</span>
                    <span className="text-2xl font-bold text-orange-600">
                      ${(selectedEvent.ticket_price * bookingData.number_of_tickets).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowBookingModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitBooking}
                      className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                    >
                      Confirm Booking
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsBrowsePage;