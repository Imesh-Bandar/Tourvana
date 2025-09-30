import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as PendingIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const TouristBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected, cancelled

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        },
        params: filter !== 'all' ? { status: filter } : {}
      };

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8085'}/api/v1/customer/bookings/my-bookings`,
        config
      );

      if (response.data.success) {
        setBookings(response.data.bookings);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.delete(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8085'}/api/v1/customer/bookings/${bookingId}`,
        config
      );

      if (response.data.success) {
        fetchBookings(); // Refresh the list
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            <PendingIcon className="w-4 h-4 mr-1" />
            Pending
          </span>
        );
      case 'approved':
      case 'confirmed':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-4 h-4 mr-1" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <XCircleIcon className="w-4 h-4 mr-1" />
            Rejected
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            <XMarkIcon className="w-4 h-4 mr-1" />
            Cancelled
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            <CheckCircleIcon className="w-4 h-4 mr-1" />
            Completed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const getBookingTypeLabel = (type) => {
    switch (type) {
      case 'tour_guide':
        return 'Tour Guide';
      case 'hotel':
        return 'Hotel';
      case 'food':
        return 'Food Order';
      case 'event':
        return 'Event';
      default:
        return type;
    }
  };

  const getProviderName = (booking) => {
    if (booking.tour_guide_id) return booking.tour_guide_id.name;
    if (booking.hotel_manager_id) return booking.hotel_manager_id.name;
    if (booking.provider_id) return booking.provider_id.name;
    if (booking.event_id) return booking.event_id.name;
    return 'Unknown Provider';
  };

  const getBookingDate = (booking) => {
    if (booking.booking_date) return new Date(booking.booking_date).toLocaleDateString();
    if (booking.check_in_date) return new Date(booking.check_in_date).toLocaleDateString();
    if (booking.order_date) return new Date(booking.order_date).toLocaleDateString();
    if (booking.event_date) return new Date(booking.event_date).toLocaleDateString();
    return 'N/A';
  };

  const getBookingDetails = (booking) => {
    if (booking.booking_type === 'tour_guide') {
      return `${booking.number_of_people} people, ${booking.duration_hours} hours`;
    }
    if (booking.booking_type === 'hotel') {
      return `${booking.room_type} room, ${booking.number_of_guests} guests`;
    }
    if (booking.booking_type === 'food') {
      return `${booking.items?.length || 0} items - $${booking.total_amount?.toFixed(2) || '0.00'}`;
    }
    if (booking.booking_type === 'event') {
      return 'Event booking';
    }
    return '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
        
        {/* Filter Tabs */}
        <div className="flex space-x-2">
          {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-600">No bookings found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {getProviderName(booking)}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {getBookingTypeLabel(booking.booking_type)}
                    </p>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>

                {/* Details */}
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-700">
                    <CalendarIcon className="w-5 h-5 mr-2 text-gray-400" />
                    {getBookingDate(booking)}
                  </div>

                  {booking.booking_time && (
                    <div className="flex items-center text-sm text-gray-700">
                      <ClockIcon className="w-5 h-5 mr-2 text-gray-400" />
                      {booking.booking_time}
                    </div>
                  )}

                  {(booking.location || booking.delivery_address) && (
                    <div className="flex items-center text-sm text-gray-700">
                      <MapPinIcon className="w-5 h-5 mr-2 text-gray-400" />
                      {booking.location || booking.delivery_address}
                    </div>
                  )}

                  <div className="text-sm text-gray-600">
                    {getBookingDetails(booking)}
                  </div>

                  {booking.special_requests && (
                    <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                      <strong>Special Requests:</strong> {booking.special_requests}
                    </div>
                  )}

                  {booking.rejection_reason && (
                    <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                      <strong>Rejection Reason:</strong> {booking.rejection_reason}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between">
                  <div className="text-xs text-gray-500">
                    Booked on {new Date(booking.createdAt).toLocaleDateString()}
                  </div>
                  
                  {booking.status === 'pending' && (
                    <button
                      onClick={() => handleCancelBooking(booking._id)}
                      className="text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TouristBookings;