import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { hotelBookingAPI } from '../../services/api';
import { showError, showBookingSuccess } from '../../utils/notifications';
import {
  XMarkIcon,
  CalendarIcon,
  UserGroupIcon,
  HomeIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

const HotelBookingModal = ({ room, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const [bookingData, setBookingData] = useState({
    check_in_date: '',
    check_out_date: '',
    number_of_guests: 1,
    number_of_rooms: 1,
    guests: [{ name: user?.name || '', age: '', special_requirements: '' }],
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    special_requests: '',
    room_preferences: [],
    early_checkin_requested: false,
    late_checkout_requested: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bookingData.check_in_date || !bookingData.check_out_date) {
      showError('Please select check-in and check-out dates');
      return;
    }

    if (!bookingData.contact_name || !bookingData.contact_email || !bookingData.contact_phone) {
      showError('Please fill in all contact information');
      return;
    }

    setLoading(true);

    try {
      const booking = {
        hotel_manager_id: room.provider_id || room.hotel_manager_id,
        rooms: [{
          room_id: room._id || room.id,
          room_type: room.room_type,
          price_per_night: parseFloat(room.price_per_night || 0),
          number_of_rooms: parseInt(bookingData.number_of_rooms)
        }],
        check_in_date: bookingData.check_in_date,
        check_out_date: bookingData.check_out_date,
        number_of_guests: parseInt(bookingData.number_of_guests),
        guests: bookingData.guests.slice(0, bookingData.number_of_guests),
        contact_name: bookingData.contact_name,
        contact_email: bookingData.contact_email,
        contact_phone: bookingData.contact_phone,
        special_requests: bookingData.special_requests,
        room_preferences: bookingData.room_preferences,
        early_checkin_requested: bookingData.early_checkin_requested,
        late_checkout_requested: bookingData.late_checkout_requested
      };

      const response = await hotelBookingAPI.createBooking(booking);

      if (response.success) {
        showBookingSuccess('hotel', response.data);
        if (onSuccess) onSuccess(response.data.booking);
        onClose();
      }
    } catch (error) {
      console.error('Hotel booking error:', error);
      showError(error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestsChange = (newGuests) => {
    const guests = parseInt(newGuests);
    setBookingData(prev => {
      const currentGuests = [...prev.guests];
      
      // Add new guests if needed
      while (currentGuests.length < guests) {
        currentGuests.push({ name: '', age: '', special_requirements: '' });
      }
      
      // Remove extra guests if reduced
      const updatedGuests = currentGuests.slice(0, guests);
      
      return {
        ...prev,
        number_of_guests: guests,
        guests: updatedGuests
      };
    });
  };

  const updateGuest = (index, field, value) => {
    const newGuests = [...bookingData.guests];
    newGuests[index] = { ...newGuests[index], [field]: value };
    setBookingData({ ...bookingData, guests: newGuests });
  };

  const calculateNights = () => {
    if (!bookingData.check_in_date || !bookingData.check_out_date) return 0;
    const checkIn = new Date(bookingData.check_in_date);
    const checkOut = new Date(bookingData.check_out_date);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateTotal = () => {
    const pricePerNight = parseFloat(room.price_per_night || 0);
    const nights = calculateNights();
    const rooms = parseInt(bookingData.number_of_rooms) || 1;
    const subtotal = pricePerNight * nights * rooms;
    
    let extras = 0;
    if (bookingData.early_checkin_requested) extras += 20;
    if (bookingData.late_checkout_requested) extras += 25;
    
    return subtotal + extras;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full sm:p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Book Hotel Room</h3>
              <p className="text-sm text-gray-600 mt-1">{room?.room_type}</p>
              <p className="text-xs text-gray-500">
                {room?.hotel_name || room?.location || 'Hotel'}
              </p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Check-in & Check-out Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Check-in Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingData.check_in_date}
                  onChange={(e) => setBookingData({ ...bookingData, check_in_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Check-out Date *
                </label>
                <input
                  type="date"
                  required
                  min={bookingData.check_in_date || new Date().toISOString().split('T')[0]}
                  value={bookingData.check_out_date}
                  onChange={(e) => setBookingData({ ...bookingData, check_out_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {calculateNights() > 0 && (
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{calculateNights()} nights</span> stay
              </div>
            )}

            {/* Number of Rooms & Guests */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <HomeIcon className="w-4 h-4 inline mr-1" />
                  Number of Rooms *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="10"
                  value={bookingData.number_of_rooms}
                  onChange={(e) => setBookingData({ ...bookingData, number_of_rooms: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <UserGroupIcon className="w-4 h-4 inline mr-1" />
                  Number of Guests *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="20"
                  value={bookingData.number_of_guests}
                  onChange={(e) => handleGuestsChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Guest Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Guest Information
              </label>
              <div className="space-y-2">
                {bookingData.guests.map((guest, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-gray-700 mb-2">Guest {index + 1}</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Full Name"
                        value={guest.name}
                        onChange={(e) => updateGuest(index, 'name', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Age (optional)"
                        min="1"
                        max="120"
                        value={guest.age}
                        onChange={(e) => updateGuest(index, 'age', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Special Requirements"
                        value={guest.special_requirements}
                        onChange={(e) => updateGuest(index, 'special_requirements', e.target.value)}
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

            {/* Additional Services */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Services
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bookingData.early_checkin_requested}
                    onChange={(e) => setBookingData({ ...bookingData, early_checkin_requested: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Early Check-in (+$20)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bookingData.late_checkout_requested}
                    onChange={(e) => setBookingData({ ...bookingData, late_checkout_requested: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Late Check-out (+$25)</span>
                </label>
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
                <span>Price per Night:</span>
                <span>${parseFloat(room.price_per_night || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Number of Nights:</span>
                <span>{calculateNights()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Number of Rooms:</span>
                <span>{bookingData.number_of_rooms}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Room Subtotal:</span>
                <span>${(parseFloat(room.price_per_night || 0) * calculateNights() * parseInt(bookingData.number_of_rooms)).toFixed(2)}</span>
              </div>
              {(bookingData.early_checkin_requested || bookingData.late_checkout_requested) && (
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Additional Services:</span>
                  <span>${((bookingData.early_checkin_requested ? 20 : 0) + (bookingData.late_checkout_requested ? 25 : 0)).toFixed(2)}</span>
                </div>
              )}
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

export default HotelBookingModal;
