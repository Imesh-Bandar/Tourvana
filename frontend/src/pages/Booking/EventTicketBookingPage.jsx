import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { eventTicketBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { ArrowLeftIcon, TicketIcon, UserPlusIcon, TrashIcon } from '@heroicons/react/24/outline';

/**
 * Event Ticket Booking Page
 * Complete booking form for event tickets
 */
const EventTicketBookingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { serviceData: event, providerId } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    number_of_tickets: 1,
    ticket_type: 'regular',
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    special_requests: '',
    dietary_requirements: '',
    accessibility_needs: ''
  });

  const [attendees, setAttendees] = useState([
    {
      name: '',
      email: '',
      phone: '',
      age: '',
      dietary_requirements: [],
      special_requirements: ''
    }
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAttendeeChange = (index, field, value) => {
    const newAttendees = [...attendees];
    newAttendees[index][field] = value;
    setAttendees(newAttendees);
  };

  const addAttendee = () => {
    if (attendees.length >= formData.number_of_tickets) {
      toast.error(`You can only add ${formData.number_of_tickets} attendees`);
      return;
    }
    setAttendees([...attendees, {
      name: '',
      email: '',
      phone: '',
      age: '',
      dietary_requirements: [],
      special_requirements: ''
    }]);
  };

  const removeAttendee = (index) => {
    if (attendees.length === 1) {
      toast.error('At least one attendee is required');
      return;
    }
    setAttendees(attendees.filter((_, i) => i !== index));
  };

  const handleTicketCountChange = (e) => {
    const count = parseInt(e.target.value);
    setFormData(prev => ({ ...prev, number_of_tickets: count }));
    
    // Adjust attendees array
    if (count > attendees.length) {
      const toAdd = count - attendees.length;
      const newAttendees = [...attendees];
      for (let i = 0; i < toAdd; i++) {
        newAttendees.push({
          name: '',
          email: '',
          phone: '',
          age: '',
          dietary_requirements: [],
          special_requirements: ''
        });
      }
      setAttendees(newAttendees);
    } else if (count < attendees.length) {
      setAttendees(attendees.slice(0, count));
    }
  };

  const calculateTotal = () => {
    const ticketPrice = parseFloat(event?.price || 0);
    const subtotal = ticketPrice * formData.number_of_tickets;
    const serviceFee = subtotal * 0.05; // 5% service fee
    const tax = subtotal * 0.08; // 8% tax
    
    return {
      subtotal,
      serviceFee,
      tax,
      total: subtotal + serviceFee + tax
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!event || !providerId) {
      toast.error('Missing booking information');
      return;
    }

    // Validate attendees
    if (attendees.length !== formData.number_of_tickets) {
      toast.error(`Please provide details for all ${formData.number_of_tickets} attendees`);
      return;
    }

    try {
      setLoading(true);

      const pricing = calculateTotal();

      const bookingData = {
        event_id: event._id,
        number_of_tickets: parseInt(formData.number_of_tickets),
        ticket_type: formData.ticket_type,
        attendees: attendees.map(a => ({
          name: a.name,
          email: a.email || undefined,
          phone: a.phone || undefined,
          age: a.age ? parseInt(a.age) : undefined,
          dietary_requirements: a.dietary_requirements,
          special_requirements: a.special_requirements || undefined
        })),
        contact_name: formData.contact_name,
        contact_email: formData.contact_email,
        contact_phone: formData.contact_phone,
        special_requests: formData.special_requests,
        dietary_requirements: formData.dietary_requirements ? formData.dietary_requirements.split(',').map(s => s.trim()) : [],
        accessibility_needs: formData.accessibility_needs ? formData.accessibility_needs.split(',').map(s => s.trim()) : [],
        service_fee: pricing.serviceFee,
        tax: pricing.tax,
        discount: 0
      };

      const response = await eventTicketBookingAPI.createBooking(bookingData);

      if (response.success) {
        toast.success('Ticket booking created successfully!');
        navigate('/tourist/dashboard', { 
          state: { 
            message: 'Your event tickets have been booked! Check your email for confirmation.',
            confirmationCode: response.data.booking.confirmation_code,
            bookingNumber: response.data.booking.booking_number
          }
        });
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  if (!event || !providerId) {
    return (
      <div className="max-w-2xl mx-auto p-6 mt-12">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Invalid Booking Request</h2>
          <p className="text-gray-600 mb-6">Missing event information</p>
          <button
            onClick={() => navigate('/browse/events')}
            className="px-6 py-3 bg-pink-500 text-white rounded-lg hover:bg-pink-600 font-medium"
          >
            Browse Events
          </button>
        </div>
      </div>
    );
  }

  const pricing = calculateTotal();
  const availableSpots = event.capacity - (event.registered_count || 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-8 text-white">
            <div className="flex items-center gap-3">
              <TicketIcon className="w-10 h-10" />
              <div>
                <h1 className="text-3xl font-bold">Book Event Tickets</h1>
                <p className="mt-2 opacity-90">Secure your spot at this amazing event</p>
              </div>
            </div>
          </div>

          {/* Event Preview */}
          <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-4 uppercase tracking-wide">Event Details</h3>
            <div className="flex items-start gap-6 bg-white p-6 rounded-xl shadow-sm">
              {event.image_url && (
                <img 
                  src={event.image_url} 
                  alt={event.title}
                  className="w-32 h-32 object-cover rounded-lg shadow-md"
                />
              )}
              <div className="flex-1">
                <h4 className="text-2xl font-bold text-gray-900 mb-2">{event.title}</h4>
                <p className="text-gray-600 mb-3">{event.description}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">📅 Date:</span>
                    <span className="ml-2 font-medium">{new Date(event.event_date).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">📍 Location:</span>
                    <span className="ml-2 font-medium">{event.location}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">🎫 Available:</span>
                    <span className="ml-2 font-medium">{availableSpots} tickets</span>
                  </div>
                  <div>
                    <span className="text-gray-500">💰 Price:</span>
                    <span className="ml-2 text-pink-600 font-bold text-lg">${parseFloat(event.price).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Number of Tickets */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Tickets <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="number_of_tickets"
                min="1"
                max={Math.min(availableSpots, 20)}
                value={formData.number_of_tickets}
                onChange={handleTicketCountChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent text-lg"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum {Math.min(availableSpots, 20)} tickets per booking
              </p>
            </div>

            {/* Ticket Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ticket Type <span className="text-red-500">*</span>
              </label>
              <select
                name="ticket_type"
                value={formData.ticket_type}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                required
              >
                <option value="regular">Regular</option>
                <option value="vip">VIP</option>
                <option value="early_bird">Early Bird</option>
                <option value="group">Group</option>
                <option value="student">Student</option>
              </select>
            </div>

            {/* Attendees Information */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 text-lg">Attendee Information</h3>
                <button
                  type="button"
                  onClick={addAttendee}
                  disabled={attendees.length >= formData.number_of_tickets}
                  className="flex items-center gap-2 px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm"
                >
                  <UserPlusIcon className="w-4 h-4" />
                  Add Attendee
                </button>
              </div>

              {attendees.map((attendee, index) => (
                <div key={index} className="p-6 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">Attendee {index + 1}</h4>
                    {attendees.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeAttendee(index)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Remove Attendee"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={attendee.name}
                      onChange={(e) => handleAttendeeChange(index, 'name', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      required
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={attendee.email}
                      onChange={(e) => handleAttendeeChange(index, 'email', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="tel"
                      placeholder="Phone (optional)"
                      value={attendee.phone}
                      onChange={(e) => handleAttendeeChange(index, 'phone', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                    <input
                      type="number"
                      placeholder="Age (optional)"
                      value={attendee.age}
                      onChange={(e) => handleAttendeeChange(index, 'age', e.target.value)}
                      min="1"
                      max="150"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    />
                  </div>

                  <textarea
                    placeholder="Special Requirements (optional)"
                    value={attendee.special_requirements}
                    onChange={(e) => handleAttendeeChange(index, 'special_requirements', e.target.value)}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  />
                </div>
              ))}
            </div>

            {/* Primary Contact Information */}
            <div className="space-y-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-900">Primary Contact Information</h3>
              <input
                type="text"
                name="contact_name"
                value={formData.contact_name}
                onChange={handleChange}
                placeholder="Your Name *"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                required
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleChange}
                  placeholder="Email *"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  required
                />
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleChange}
                  placeholder="Phone Number *"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                  required
                />
              </div>
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dietary Requirements
                </label>
                <input
                  type="text"
                  name="dietary_requirements"
                  value={formData.dietary_requirements}
                  onChange={handleChange}
                  placeholder="e.g., Vegetarian, Vegan (comma separated)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Accessibility Needs
                </label>
                <input
                  type="text"
                  name="accessibility_needs"
                  value={formData.accessibility_needs}
                  onChange={handleChange}
                  placeholder="e.g., Wheelchair, Sign language (comma separated)"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Special Requests
              </label>
              <textarea
                name="special_requests"
                value={formData.special_requests}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                placeholder="Any special requests or notes for the event organizer..."
              />
            </div>

            {/* Pricing Summary */}
            <div className="p-6 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200 shadow-inner">
              <h3 className="font-bold text-gray-900 mb-4 text-lg flex items-center gap-2">
                <TicketIcon className="w-6 h-6 text-pink-600" />
                Booking Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {formData.number_of_tickets} × Ticket @ ${parseFloat(event.price).toFixed(2)}
                  </span>
                  <span className="font-medium">${pricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Service Fee (5%)</span>
                  <span className="font-medium">${pricing.serviceFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax (8%)</span>
                  <span className="font-medium">${pricing.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-2xl font-bold text-gray-900 pt-4 border-t-2 border-pink-300">
                  <span>Total</span>
                  <span className="text-pink-600">${pricing.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-4 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || availableSpots < formData.number_of_tickets}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg hover:from-pink-600 hover:to-purple-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Booking Tickets...
                  </span>
                ) : availableSpots < formData.number_of_tickets ? (
                  `Only ${availableSpots} tickets available`
                ) : (
                  'Complete Booking'
                )}
              </button>
            </div>

            <p className="text-sm text-gray-500 text-center mt-4 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <span className="font-medium">🎫 Note:</span> You will receive a confirmation email with your unique confirmation code.
              Please bring this code or your ID to check in at the event.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventTicketBookingPage;
