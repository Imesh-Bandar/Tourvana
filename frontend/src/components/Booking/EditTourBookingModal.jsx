import React, { useState, useEffect } from 'react';
import { tourGuideBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  XMarkIcon,
  CalendarIcon,
  UserGroupIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

const EditTourBookingModal = ({ booking, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState({
    start_date: '',
    end_date: '',
    number_of_people: 1,
    contact_name: '',
    contact_email: '',
    contact_phone: '',
    language_preference: 'English',
    special_requests: '',
    dietary_requirements: [],
    accessibility_requirements: [],
    accommodation_preference: 'no_preference',
    transportation_required: false,
    accommodation_required: false,
    meals_required: false
  });

  useEffect(() => {
    if (booking) {
      setBookingData({
        start_date: booking.start_date ? new Date(booking.start_date).toISOString().split('T')[0] : '',
        end_date: booking.end_date ? new Date(booking.end_date).toISOString().split('T')[0] : '',
        number_of_people: booking.number_of_people || 1,
        contact_name: booking.contact_name || '',
        contact_email: booking.contact_email || '',
        contact_phone: booking.contact_phone || '',
        language_preference: booking.language_preference || 'English',
        special_requests: booking.special_requests || '',
        dietary_requirements: booking.dietary_requirements || [],
        accessibility_requirements: booking.accessibility_requirements || [],
        accommodation_preference: booking.accommodation_preference || 'no_preference',
        transportation_required: booking.transportation_required || false,
        accommodation_required: booking.accommodation_required || false,
        meals_required: booking.meals_required || false
      });
    }
  }, [booking]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Only allow editing if booking is still pending
    if (booking.status !== 'pending') {
      toast.error('Only pending bookings can be edited');
      return;
    }

    setLoading(true);

    try {
      // Cancel the old booking and create a new one
      await tourGuideBookingAPI.cancelBooking(booking._id, 'Booking updated by user');

      const newBooking = {
        tour_guide_id: booking.tour_guide_id._id || booking.tour_guide_id,
        destination: booking.destination,
        start_date: bookingData.start_date,
        end_date: bookingData.end_date,
        number_of_people: parseInt(bookingData.number_of_people),
        contact_name: bookingData.contact_name,
        contact_email: bookingData.contact_email,
        contact_phone: bookingData.contact_phone,
        language_preference: bookingData.language_preference,
        special_requests: bookingData.special_requests,
        dietary_requirements: bookingData.dietary_requirements,
        accessibility_requirements: bookingData.accessibility_requirements,
        accommodation_preference: bookingData.accommodation_preference,
        transportation_required: bookingData.transportation_required,
        accommodation_required: bookingData.accommodation_required,
        meals_required: bookingData.meals_required
      };

      const response = await tourGuideBookingAPI.createBooking(newBooking);

      if (response.success) {
        toast.success('Booking updated successfully!');
        if (onSuccess) onSuccess(response.data.booking);
        onClose();
      }
    } catch (error) {
      console.error('Edit booking error:', error);
      toast.error(error.message || 'Failed to update booking');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Edit Tour Booking</h3>
              <p className="text-sm text-gray-600 mt-1">Booking #{booking.booking_number}</p>
              {booking.status !== 'pending' && (
                <p className="text-xs text-red-600 mt-1">Note: Only pending bookings can be edited</p>
              )}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  disabled={booking.status !== 'pending'}
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingData.start_date}
                  onChange={(e) => setBookingData({ ...bookingData, start_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  End Date *
                </label>
                <input
                  type="date"
                  required
                  disabled={booking.status !== 'pending'}
                  min={bookingData.start_date || new Date().toISOString().split('T')[0]}
                  value={bookingData.end_date}
                  onChange={(e) => setBookingData({ ...bookingData, end_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <UserGroupIcon className="w-4 h-4 inline mr-1" />
                Number of People *
              </label>
              <input
                type="number"
                required
                disabled={booking.status !== 'pending'}
                min="1"
                max="50"
                value={bookingData.number_of_people}
                onChange={(e) => setBookingData({ ...bookingData, number_of_people: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  disabled={booking.status !== 'pending'}
                  value={bookingData.contact_name}
                  onChange={(e) => setBookingData({ ...bookingData, contact_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Email *
                </label>
                <input
                  type="email"
                  required
                  disabled={booking.status !== 'pending'}
                  value={bookingData.contact_email}
                  onChange={(e) => setBookingData({ ...bookingData, contact_email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  disabled={booking.status !== 'pending'}
                  value={bookingData.contact_phone}
                  onChange={(e) => setBookingData({ ...bookingData, contact_phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Language Preference
              </label>
              <select
                disabled={booking.status !== 'pending'}
                value={bookingData.language_preference}
                onChange={(e) => setBookingData({ ...bookingData, language_preference: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Italian">Italian</option>
                <option value="Chinese">Chinese</option>
                <option value="Japanese">Japanese</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Services
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    disabled={booking.status !== 'pending'}
                    checked={bookingData.transportation_required}
                    onChange={(e) => setBookingData({ ...bookingData, transportation_required: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500 disabled:opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">Transportation Required</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    disabled={booking.status !== 'pending'}
                    checked={bookingData.accommodation_required}
                    onChange={(e) => setBookingData({ ...bookingData, accommodation_required: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500 disabled:opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">Accommodation Required</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    disabled={booking.status !== 'pending'}
                    checked={bookingData.meals_required}
                    onChange={(e) => setBookingData({ ...bookingData, meals_required: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500 disabled:opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">Meals Required</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Requests
              </label>
              <textarea
                rows="3"
                disabled={booking.status !== 'pending'}
                value={bookingData.special_requests}
                onChange={(e) => setBookingData({ ...bookingData, special_requests: e.target.value })}
                placeholder="Any special requirements or requests..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 disabled:bg-gray-100"
              ></textarea>
            </div>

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
                disabled={loading || booking.status !== 'pending'}
                className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Updating...' : 'Update Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditTourBookingModal;
