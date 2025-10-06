import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import Alert from '../../components/common/Alert';
import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  TicketIcon,
  CurrencyDollarIcon,
  ArrowLeftIcon,
  PlusIcon,
  MinusIcon
} from '@heroicons/react/24/outline';

const EventBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const provider = location.state?.provider;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [bookingDetails, setBookingDetails] = useState({
    number_of_tickets: 1,
    attendees: [],
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: '',
    special_requests: '',
    dietary_requirements: [],
    accessibility_needs: []
  });

  // Check if user is tourist and tickets are available
  const [isTourist, setIsTourist] = useState(false);
  const [ticketsAvailable, setTicketsAvailable] = useState(false);

  useEffect(() => {
    // Check if user is a tourist
    if (user && (user.role === 'tourist' || user.primary_role === 'tourist')) {
      setIsTourist(true);
    } else {
      setIsTourist(false);
    }

    if (provider) {
      fetchEvents();
    }
  }, [provider, user]);

  useEffect(() => {
    // Update attendees array when number of tickets changes
    const currentAttendees = bookingDetails.attendees;
    const newAttendees = [];

    for (let i = 0; i < bookingDetails.number_of_tickets; i++) {
      if (currentAttendees[i]) {
        newAttendees.push(currentAttendees[i]);
      } else {
        newAttendees.push({
          name: i === 0 ? bookingDetails.contact_name : '',
          email: i === 0 ? bookingDetails.contact_email : '',
          age: '',
          special_requirements: ''
        });
      }
    }

    setBookingDetails(prev => ({
      ...prev,
      attendees: newAttendees
    }));
  }, [bookingDetails.number_of_tickets]);

  const fetchEvents = async () => {
    try {
      setEventsLoading(true);
      // Fetch events for this event manager
      const response = await api.get('/Event-Manager/events', {
        params: { manager_id: provider._id }
      });

      if (response.success) {
        setEvents(response.data.events || []);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load events');
    } finally {
      setEventsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };


  //fetch("http://localhost:5000/api/Event-Manager/events?manager_id=64a7f0f4c8b4f2b1d6e4c3a9")


  const handleAttendeeChange = (index, field, value) => {
    setBookingDetails(prev => {
      const newAttendees = [...prev.attendees];
      newAttendees[index] = {
        ...newAttendees[index],
        [field]: value
      };
      return {
        ...prev,
        attendees: newAttendees
      };
    });
  };

  const handleArrayInputChange = (name, value) => {
    const values = value.split(',').map(item => item.trim()).filter(Boolean);
    setBookingDetails(prev => ({
      ...prev,
      [name]: values
    }));
  };

  const incrementTickets = () => {
    if (selectedEvent && bookingDetails.number_of_tickets < (selectedEvent.capacity - selectedEvent.registered_count)) {
      setBookingDetails(prev => ({
        ...prev,
        number_of_tickets: prev.number_of_tickets + 1
      }));
    }
  };

  const decrementTickets = () => {
    if (bookingDetails.number_of_tickets > 1) {
      setBookingDetails(prev => ({
        ...prev,
        number_of_tickets: prev.number_of_tickets - 1
      }));
    }
  };

  const calculateTotal = () => {
    if (!selectedEvent) return 0;
    return selectedEvent.price * bookingDetails.number_of_tickets;
  };

  const getAvailableTickets = (event) => {
    return event.capacity - event.registered_count;
  };

  const checkTicketAvailability = (event) => {
    const available = getAvailableTickets(event);
    setTicketsAvailable(available > 0);
    return available > 0;
  };

  const handleEventSelection = (event) => {
    if (!isTourist) {
      toast.error('Only tourists can book event tickets');
      return;
    }

    if (!checkTicketAvailability(event)) {
      toast.error('No tickets available for this event');
      return;
    }

    setSelectedEvent(event);
    setBookingDetails(prev => ({
      ...prev,
      number_of_tickets: 1
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Check if user is tourist
      if (!isTourist) {
        toast.error('Only tourists can book event tickets');
        return;
      }

      if (!selectedEvent) {
        toast.error('Please select an event');
        return;
      }

      // Check ticket availability before booking
      if (!checkTicketAvailability(selectedEvent)) {
        toast.error('No tickets available for this event');
        return;
      }

      const bookingData = {
        event_id: selectedEvent._id,
        number_of_tickets: bookingDetails.number_of_tickets,
        attendees: bookingDetails.attendees.filter(attendee => attendee.name.trim()),
        contact_name: bookingDetails.contact_name,
        contact_email: bookingDetails.contact_email,
        contact_phone: bookingDetails.contact_phone,
        special_requests: bookingDetails.special_requests,
        dietary_requirements: bookingDetails.dietary_requirements,
        accessibility_needs: bookingDetails.accessibility_needs
      };

      const response = await api.eventBooking.createBooking(bookingData);

      if (response.success) {
        toast.success('Event booking confirmed! You will receive your tickets via email.');
        setTimeout(() => {
          navigate('/tourist/dashboard');
        }, 2000);
      }
    } catch (err) {
      console.error('Error creating event booking:', err);
      toast.error(err.message || 'Failed to create event booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Provider Selected</h2>
          <p className="text-gray-600 mb-4">Please select an event manager to book an event.</p>
          <button
            onClick={() => navigate('/home')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Providers
          </button>
        </div>
      </div>
    );
  }

  // Show message for non-tourists
  if (!isTourist) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
              <TicketIcon className="w-6 h-6 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-red-900 mb-2">Tickets Not Available</h2>
            <p className="text-red-700 mb-4">
              Event tickets are only available for tourists. Please sign in as a tourist to book event tickets.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/signin')}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-md p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TicketIcon className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-4">
            Your event booking has been submitted. You will receive a confirmation email with your ticket details.
          </p>
          <p className="text-sm text-gray-500">Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              <span>Back</span>
            </button>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">
                {provider.roles?.event_manager?.organization_name || provider.name}
              </h1>
              <p className="text-gray-600">Book Event Tickets</p>
            </div>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <Alert
            type="error"
            message={error}
            onClose={() => setError(null)}
            autoClose={true}
            duration={5000}
          />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Events List */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Available Events</h2>

            {eventsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading events...</p>
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No events available</p>
              </div>
            ) : (
              <div className="space-y-6">
                {events.map((event) => {
                  const availableTickets = getAvailableTickets(event);
                  const isSelected = selectedEvent?._id === event._id;

                  return (
                    <div
                      key={event._id}
                      className={`bg-white rounded-lg shadow-md overflow-hidden cursor-pointer transition-all ${isSelected ? 'ring-2 ring-orange-500' : 'hover:shadow-lg'
                        }`}
                      onClick={() => handleEventSelection(event)}
                    >
                      {event.image_url && (
                        <img
                          src={event.image_url}
                          alt={event.title}
                          className="w-full h-48 object-cover"
                        />
                      )}
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                            <p className="text-gray-600">{event.description}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-orange-600">
                              ${event.price}
                            </div>
                            <div className="text-sm text-gray-500">per ticket</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center text-gray-700">
                            <CalendarDaysIcon className="w-4 h-4 mr-2" />
                            <span>{new Date(event.event_date).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center text-gray-700">
                            <ClockIcon className="w-4 h-4 mr-2" />
                            <span>{new Date(event.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className="flex items-center text-gray-700">
                            <MapPinIcon className="w-4 h-4 mr-2" />
                            <span>{event.location}</span>
                          </div>
                          <div className="flex items-center text-gray-700">
                            <UserGroupIcon className="w-4 h-4 mr-2" />
                            <span>{availableTickets} available</span>
                          </div>
                        </div>

                        {event.category && (
                          <div className="mt-3">
                            <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 text-sm rounded-full">
                              {event.category}
                            </span>
                          </div>
                        )}

                        {availableTickets === 0 && (
                          <div className="mt-3">
                            <span className="inline-block px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                              Sold Out
                            </span>
                          </div>
                        )}

                        {isSelected && (
                          <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                            <p className="text-orange-700 font-medium">✓ Selected for booking</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Booking Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Booking Details</h3>

              {selectedEvent ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Event Summary */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">{selectedEvent.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      {new Date(selectedEvent.event_date).toLocaleDateString()} at{' '}
                      {new Date(selectedEvent.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <p className="text-sm text-gray-600">{selectedEvent.location}</p>
                  </div>

                  {/* Number of Tickets */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Tickets
                    </label>
                    <div className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={decrementTickets}
                        disabled={bookingDetails.number_of_tickets <= 1}
                        className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors disabled:opacity-50"
                      >
                        <MinusIcon className="w-4 h-4" />
                      </button>
                      <span className="text-xl font-semibold px-4">{bookingDetails.number_of_tickets}</span>
                      <button
                        type="button"
                        onClick={incrementTickets}
                        disabled={bookingDetails.number_of_tickets >= getAvailableTickets(selectedEvent)}
                        className="w-10 h-10 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-colors disabled:opacity-50"
                      >
                        <PlusIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {getAvailableTickets(selectedEvent)} tickets available
                    </p>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-900">Contact Information</h4>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="contact_name"
                        value={bookingDetails.contact_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="contact_email"
                        value={bookingDetails.contact_email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="contact_phone"
                        value={bookingDetails.contact_phone}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  {/* Attendee Information */}
                  {bookingDetails.number_of_tickets > 1 && (
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900">Attendee Information</h4>
                      {bookingDetails.attendees.map((attendee, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-3">
                          <h5 className="font-medium text-gray-900 mb-2">Attendee {index + 1}</h5>
                          <div className="space-y-2">
                            <input
                              type="text"
                              placeholder="Full Name"
                              value={attendee.name}
                              onChange={(e) => handleAttendeeChange(index, 'name', e.target.value)}
                              required
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                            />
                            <input
                              type="email"
                              placeholder="Email"
                              value={attendee.email}
                              onChange={(e) => handleAttendeeChange(index, 'email', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                            />
                            <input
                              type="number"
                              placeholder="Age"
                              value={attendee.age}
                              onChange={(e) => handleAttendeeChange(index, 'age', e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Special Requirements */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dietary Requirements
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Vegetarian, Gluten-free (comma separated)"
                      value={bookingDetails.dietary_requirements.join(', ')}
                      onChange={(e) => handleArrayInputChange('dietary_requirements', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Accessibility Needs
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Wheelchair access, Sign language (comma separated)"
                      value={bookingDetails.accessibility_needs.join(', ')}
                      onChange={(e) => handleArrayInputChange('accessibility_needs', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Requests
                    </label>
                    <textarea
                      name="special_requests"
                      value={bookingDetails.special_requests}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Any special requests or notes..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                    ></textarea>
                  </div>

                  {/* Total */}
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center font-bold text-lg">
                      <span>Total:</span>
                      <span>${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                      <p className="text-red-600 text-sm">{error}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Booking...' : 'Book Tickets'}
                  </button>
                </form>
              ) : (
                <p className="text-gray-600">Please select an event to continue with booking.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventBookingPage;