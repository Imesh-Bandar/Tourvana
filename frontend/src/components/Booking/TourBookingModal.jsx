import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { tourGuideBookingAPI } from '../../services/api';
import { showError, showBookingSuccess } from '../../utils/notifications';
import {
  XMarkIcon,
  CalendarIcon,
  UserGroupIcon,
  MapPinIcon,
  LanguageIcon
} from '@heroicons/react/24/outline';

const TourBookingModal = ({ tour, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const [bookingData, setBookingData] = useState({
    start_date: '',
    end_date: '',
    number_of_people: 1,
    contact_name: user?.name || '',
    contact_email: user?.email || '',
    contact_phone: user?.contact_number || '',
    language_preference: 'English',
    special_requests: '',
    dietary_requirements: [],
    accessibility_requirements: [],
    accommodation_preference: 'no_preference',
    transportation_required: false,
    accommodation_required: false,
    meals_required: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!bookingData.start_date || !bookingData.end_date) {
      showError('Please select start and end dates');
      return;
    }

    if (!bookingData.contact_name || !bookingData.contact_email || !bookingData.contact_phone) {
      showError('Please fill in all contact information');
      return;
    }

    setLoading(true);

    try {
      const booking = {
        tour_guide_id: tour.guide_id || tour.provider_id || tour._id,
        destination: tour.location || tour.destination || tour.title,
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

      const response = await tourGuideBookingAPI.createBooking(booking);

      if (response.success) {
        showBookingSuccess('tour', response.data);
        if (onSuccess) onSuccess(response.data.booking);
        onClose();
      }
    } catch (error) {
      console.error('Tour booking error:', error);
      showError(error.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = () => {
    if (!bookingData.start_date || !bookingData.end_date) return 0;
    const start = new Date(bookingData.start_date);
    const end = new Date(bookingData.end_date);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Book Tour</h3>
              <p className="text-sm text-gray-600 mt-1">{tour?.title || tour?.name}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <CalendarIcon className="w-4 h-4 inline mr-1" />
                  Start Date *
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingData.start_date}
                  onChange={(e) => setBookingData({ ...bookingData, start_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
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
                  min={bookingData.start_date || new Date().toISOString().split('T')[0]}
                  value={bookingData.end_date}
                  onChange={(e) => setBookingData({ ...bookingData, end_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {calculateDuration() > 0 && (
              <div className="text-sm text-gray-600">
                Duration: <span className="font-semibold">{calculateDuration()} days</span>
              </div>
            )}

            {/* Number of People */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <UserGroupIcon className="w-4 h-4 inline mr-1" />
                Number of People *
              </label>
              <input
                type="number"
                required
                min="1"
                max="50"
                value={bookingData.number_of_people}
                onChange={(e) => setBookingData({ ...bookingData, number_of_people: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={bookingData.contact_name}
                  onChange={(e) => setBookingData({ ...bookingData, contact_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Email *
                </label>
                <input
                  type="email"
                  required
                  value={bookingData.contact_email}
                  onChange={(e) => setBookingData({ ...bookingData, contact_email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={bookingData.contact_phone}
                  onChange={(e) => setBookingData({ ...bookingData, contact_phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Language Preference */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <LanguageIcon className="w-4 h-4 inline mr-1" />
                Language Preference
              </label>
              <select
                value={bookingData.language_preference}
                onChange={(e) => setBookingData({ ...bookingData, language_preference: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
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

            {/* Additional Services */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Services
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bookingData.transportation_required}
                    onChange={(e) => setBookingData({ ...bookingData, transportation_required: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Transportation Required</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bookingData.accommodation_required}
                    onChange={(e) => setBookingData({ ...bookingData, accommodation_required: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Accommodation Required</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bookingData.meals_required}
                    onChange={(e) => setBookingData({ ...bookingData, meals_required: e.target.checked })}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Meals Required</span>
                </label>
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Special Requests
              </label>
              <textarea
                rows="3"
                value={bookingData.special_requests}
                onChange={(e) => setBookingData({ ...bookingData, special_requests: e.target.value })}
                placeholder="Any special requirements or requests..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              ></textarea>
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

export default TourBookingModal;
