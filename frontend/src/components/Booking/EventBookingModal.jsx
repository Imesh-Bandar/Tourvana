import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { eventBookingAPI, eventManagerAPI } from '../../services/api';
import { showError, showBookingSuccess } from '../../utils/notifications';
import {
  XMarkIcon,
  TicketIcon,
  UserGroupIcon,
  EnvelopeIcon,
  PhoneIcon
} from '@heroicons/react/24/outline';

const EventBookingModal = ({ event, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [bookingData, setBookingData] = useState({
    number_of_tickets: 1,
    ticket_type: '',
    ticket_id: '',
    attendees: [{ name: user?.name || '', email: user?.email || '', age: '', special_requirements: '' }],
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    special_requests: '',
    dietary_requirements: [],
    accessibility_needs: []
  });

  useEffect(() => {
    fetchEventTickets();
  }, [event]);

  const fetchEventTickets = async () => {
    try {
      setTicketsLoading(true);
      // Try to fetch tickets for this event
      const response = await eventManagerAPI.getTicketsByEvent(event._id || event.id);
      
      if (response.success && response.data.tickets) {
        const availableTickets = response.data.tickets.filter(ticket => 
          ticket.is_active && ticket.available_quantity > 0
        );
        setTickets(availableTickets);
        
        // Auto-select first available ticket
        if (availableTickets.length > 0) {
          const firstTicket = availableTickets[0];
          setSelectedTicket(firstTicket);
          setBookingData(prev => ({
            ...prev,
            ticket_type: firstTicket.ticket_type,
            ticket_id: firstTicket._id
          }));
        }
      } else {
        setTickets([]);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setTickets([]);
    } finally {
      setTicketsLoading(false);
    }
  };

  const handleTicketSelect = (ticket) => {
    setSelectedTicket(ticket);
    setBookingData(prev => ({
      ...prev,
      ticket_type: ticket.ticket_type,
      ticket_id: ticket._id
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bookingData.contact_name || !bookingData.contact_email || !bookingData.contact_phone) {
      showError('Please fill in all contact information');
      return;
    }

    if (tickets.length > 0 && !bookingData.ticket_id) {
      showError('Please select a ticket type');
      return;
    }

    setLoading(true);

    try {
      const booking = {
        event_id: event._id || event.id,
        number_of_tickets: parseInt(bookingData.number_of_tickets),
        ticket_type: bookingData.ticket_type,
        ticket_id: bookingData.ticket_id,
        attendees: bookingData.attendees.slice(0, bookingData.number_of_tickets),
        contact_name: bookingData.contact_name,
        contact_email: bookingData.contact_email,
        contact_phone: bookingData.contact_phone,
        special_requests: bookingData.special_requests,
        dietary_requirements: bookingData.dietary_requirements,
        accessibility_needs: bookingData.accessibility_needs
      };

      const response = await eventBookingAPI.createBooking(booking);

      if (response.success) {
        showBookingSuccess('event', response.data);
        if (onSuccess) onSuccess(response.data.booking);
        onClose();
      }
    } catch (error) {
      console.error('Event booking error:', error);
      showError(error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const handleTicketsChange = (newTickets) => {
    const tickets = parseInt(newTickets);
    setBookingData(prev => {
      const currentAttendees = [...prev.attendees];
      
      // Add new attendees if needed
      while (currentAttendees.length < tickets) {
        currentAttendees.push({ name: '', email: '', age: '', special_requirements: '' });
      }
      
      // Remove extra attendees if reduced
      const updatedAttendees = currentAttendees.slice(0, tickets);
      
      return {
        ...prev,
        number_of_tickets: tickets,
        attendees: updatedAttendees
      };
    });
  };

  const updateAttendee = (index, field, value) => {
    const newAttendees = [...bookingData.attendees];
    newAttendees[index] = { ...newAttendees[index], [field]: value };
    setBookingData({ ...bookingData, attendees: newAttendees });
  };

  const calculateTotal = () => {
    const price = selectedTicket ? parseFloat(selectedTicket.price || 0) : parseFloat(event.price || 0);
    const tickets = parseInt(bookingData.number_of_tickets) || 1;
    return price * tickets;
  };

  const availableTickets = (event.capacity || 100) - (event.registered_count || 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full sm:p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Book Event Tickets</h3>
              <p className="text-sm text-gray-600 mt-1">{event?.title || event?.name}</p>
              <p className="text-xs text-gray-500">
                {availableTickets} tickets available
              </p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Number of Tickets */}
            {/* Ticket Selection */}
            {ticketsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                <span className="ml-2 text-gray-600">Loading available tickets...</span>
              </div>
            ) : tickets.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">Tickets Not Available</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      The event manager hasn't created tickets for this event yet. Please check back later or contact the organizer.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <TicketIcon className="w-4 h-4 inline mr-1" />
                  Select Ticket Type *
                </label>
                <div className="space-y-3">
                  {tickets.map((ticket) => (
                    <div
                      key={ticket._id}
                      onClick={() => handleTicketSelect(ticket)}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedTicket?._id === ticket._id
                          ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-200'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center">
                            <input
                              type="radio"
                              name="ticket_type"
                              checked={selectedTicket?._id === ticket._id}
                              onChange={() => handleTicketSelect(ticket)}
                              className="mr-3 text-orange-600 focus:ring-orange-500"
                            />
                            <div>
                              <h4 className="font-medium text-gray-900 capitalize">
                                {ticket.ticket_name}
                              </h4>
                              <p className="text-sm text-gray-600 capitalize">
                                {ticket.ticket_type.replace('_', ' ')} Ticket
                              </p>
                            </div>
                          </div>
                          {ticket.description && (
                            <p className="text-sm text-gray-500 mt-2 ml-6">
                              {ticket.description}
                            </p>
                          )}
                          {ticket.benefits && ticket.benefits.length > 0 && (
                            <div className="mt-2 ml-6">
                              <p className="text-xs text-gray-500 mb-1">Includes:</p>
                              <div className="flex flex-wrap gap-1">
                                {ticket.benefits.slice(0, 3).map((benefit, index) => (
                                  <span key={index} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                    {benefit}
                                  </span>
                                ))}
                                {ticket.benefits.length > 3 && (
                                  <span className="text-xs text-gray-500">+{ticket.benefits.length - 3} more</span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-lg font-bold text-orange-600">
                            ${parseFloat(ticket.price || 0).toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {ticket.available_quantity} available
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Only show ticket quantity if tickets are available */}
            {tickets.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <TicketIcon className="w-4 h-4 inline mr-1" />
                  Number of Tickets *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={Math.min(selectedTicket?.available_quantity || availableTickets, selectedTicket?.max_per_booking || 50)}
                  value={bookingData.number_of_tickets}
                  onChange={(e) => handleTicketsChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            )}

            {/* Attendee Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <UserGroupIcon className="w-4 h-4 inline mr-1" />
                Attendee Information
              </label>
              <div className="space-y-3">
                {bookingData.attendees.map((attendee, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-gray-700 mb-2">Attendee {index + 1}</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={attendee.name}
                        onChange={(e) => updateAttendee(index, 'name', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                      />
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={attendee.email}
                        onChange={(e) => updateAttendee(index, 'email', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Age (optional)"
                        min="1"
                        max="120"
                        value={attendee.age}
                        onChange={(e) => updateAttendee(index, 'age', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Primary Contact Information
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Contact Name"
                    value={bookingData.contact_name}
                    onChange={(e) => setBookingData({ ...bookingData, contact_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <input
                    type="email"
                    required
                    placeholder="Contact Email"
                    value={bookingData.contact_email}
                    onChange={(e) => setBookingData({ ...bookingData, contact_email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <input
                    type="tel"
                    required
                    placeholder="Contact Phone"
                    value={bookingData.contact_phone}
                    onChange={(e) => setBookingData({ ...bookingData, contact_phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Requests
              </label>
              <textarea
                rows="2"
                value={bookingData.special_requests}
                onChange={(e) => setBookingData({ ...bookingData, special_requests: e.target.value })}
                placeholder="Any special requirements or requests..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              ></textarea>
            </div>

            {/* Total */}
            {(tickets.length > 0 || event.price) && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Price per Ticket:</span>
                  <span>${(selectedTicket ? parseFloat(selectedTicket.price || 0) : parseFloat(event.price || 0)).toFixed(2)}</span>
                </div>
                {selectedTicket && (
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Ticket Type:</span>
                    <span className="capitalize">{selectedTicket.ticket_name}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Number of Tickets:</span>
                  <span>{bookingData.number_of_tickets}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
                  <span>Total:</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || (tickets.length > 0 && !selectedTicket) || (tickets.length === 0 && !event.price)}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Booking...' : 
                 tickets.length === 0 ? 'Tickets Not Available' : 
                 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventBookingModal;
