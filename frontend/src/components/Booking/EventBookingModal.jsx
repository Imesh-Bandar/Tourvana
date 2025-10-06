import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { eventBookingAPI } from '../../services/api';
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

  // Check if user is a tourist - only tourists can book events
  if (user?.role !== 'tourist') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TicketIcon className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Booking Not Available</h2>
            <p className="text-gray-600 mb-6">
              Only tourists can book event tickets. Your current role is: {user?.role?.replace('_', ' ')}
            </p>
            <button
              onClick={onClose}
              className="w-full py-2 px-4 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const [bookingData, setBookingData] = useState({
    number_of_tickets: 1,
    attendees: [{ name: user?.name || '', email: user?.email || '', age: '', special_requirements: '' }],
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    special_requests: '',
    dietary_requirements: [],
    accessibility_needs: []
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Double-check user role before proceeding
    if (user?.role !== 'tourist') {
      showError('Only tourists can book event tickets');
      return;
    }

    if (!bookingData.contact_name || !bookingData.contact_email || !bookingData.contact_phone) {
      showError('Please fill in all contact information');
      return;
    }

    setLoading(true);

    try {
      const booking = {
        event_id: event._id || event.id,
        number_of_tickets: parseInt(bookingData.number_of_tickets),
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
    const price = parseFloat(event.price || 0);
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <TicketIcon className="w-4 h-4 inline mr-1" />
                Number of Tickets *
              </label>
              <input
                type="number"
                required
                min="1"
                max={Math.min(availableTickets, 50)}
                value={bookingData.number_of_tickets}
                onChange={(e) => handleTicketsChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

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
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Price per Ticket:</span>
                <span>${parseFloat(event.price || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Number of Tickets:</span>
                <span>{bookingData.number_of_tickets}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 border-t pt-2">
                <span>Total:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>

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
                disabled={loading}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventBookingModal;
