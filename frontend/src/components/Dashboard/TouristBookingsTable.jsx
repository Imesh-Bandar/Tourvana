import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDaysIcon,
  ClockIcon,
  UserIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  EyeIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
  FunnelIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { authAPI } from '../../services/api';

const TouristBookingsTable = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [cancellationReason, setCancellationReason] = useState('');

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
    completed: 'bg-blue-100 text-blue-800'
  };

  const statusLabels = {
    pending: 'Pending Review',
    confirmed: 'Confirmed',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    completed: 'Completed'
  };

  // Fetch bookings
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await authAPI.get('/api/v1/bookings/tourist', {
        params: {
          status: filter === 'all' ? undefined : filter,
          limit: 50
        }
      });

      if (response.data.success) {
        setBookings(response.data.data.bookings);
      } else {
        throw new Error(response.data.message || 'Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(error.response?.data?.message || error.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  // Cancel booking
  const cancelBooking = async (bookingId) => {
    try {
      setActionLoading(true);
      
      const payload = {
        cancellation_reason: cancellationReason || 'Cancelled by customer'
      };

      const response = await authAPI.put(`/api/v1/bookings/${bookingId}/cancel`, payload);

      if (response.data.success) {
        // Update booking in state
        setBookings(prev => prev.map(booking => 
          booking._id === bookingId 
            ? { ...booking, status: 'cancelled', cancellation_reason: cancellationReason }
            : booking
        ));
        
        setShowModal(false);
        setSelectedBooking(null);
        setCancellationReason('');
        
        alert('Booking cancelled successfully!');
      } else {
        throw new Error(response.data.message || 'Failed to cancel booking');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert(error.response?.data?.message || error.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(false);
    }
  };

  // Open booking details modal
  const openBookingModal = (booking) => {
    setSelectedBooking(booking);
    setCancellationReason('');
    setShowModal(true);
  };

  // Navigate to provider details
  const viewProviderDetails = (providerId) => {
    navigate(`/providers/${providerId}`);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time
  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Get provider display name
  const getProviderDisplayName = (provider) => {
    if (!provider) return 'Unknown Provider';
    
    switch (provider.primary_role) {
      case 'food_provider':
        return provider.roles?.food_provider?.business_name || provider.name;
      case 'event_manager':
        return provider.roles?.event_manager?.organization_name || provider.name;
      case 'hotel_manager':
        return provider.roles?.hotel_manager?.hotel_name || provider.name;
      default:
        return provider.name;
    }
  };

  useEffect(() => {
    if (user && user.role === 'tourist') {
      fetchBookings();
    }
  }, [user, filter]);

  if (!user || user.role !== 'tourist') {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">This section is only available for tourists.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
        <span className="ml-2 text-gray-600">Loading bookings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">Error: {error}</p>
        <button
          onClick={fetchBookings}
          className="mt-2 text-red-600 hover:text-red-800 font-medium"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
        
        {/* Filter */}
        <div className="flex items-center space-x-2">
          <FunnelIcon className="w-5 h-5 text-gray-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="all">All Bookings</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Bookings Table */}
      {bookings.length > 0 ? (
        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Provider
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={booking.provider_id?.profile_picture || '/api/placeholder/40/40'}
                            alt={getProviderDisplayName(booking.provider_id)}
                            onError={(e) => {
                              e.target.src = '/api/placeholder/40/40';
                            }}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {getProviderDisplayName(booking.provider_id)}
                          </div>
                          <div className="text-sm text-gray-500 capitalize">
                            {booking.provider_type?.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        <div className="flex items-center mb-1">
                          <UserIcon className="w-4 h-4 text-gray-400 mr-1" />
                          {booking.group_size} {booking.group_size === 1 ? 'person' : 'people'}
                        </div>
                        <div className="flex items-center mb-1">
                          <ClockIcon className="w-4 h-4 text-gray-400 mr-1" />
                          {booking.duration_text}
                        </div>
                        <div className="flex items-center">
                          <MapPinIcon className="w-4 h-4 text-gray-400 mr-1" />
                          <span className="text-xs text-gray-600 truncate max-w-32">
                            {booking.location}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="flex items-center mb-1">
                          <CalendarDaysIcon className="w-4 h-4 text-gray-400 mr-1" />
                          {formatDate(booking.service_date)}
                        </div>
                        <div className="flex items-center">
                          <ClockIcon className="w-4 h-4 text-gray-400 mr-1" />
                          {formatTime(booking.service_time)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="flex items-center">
                          <CurrencyDollarIcon className="w-4 h-4 text-gray-400 mr-1" />
                          ${booking.final_cost || booking.total_cost}
                        </div>
                        {booking.final_cost && booking.final_cost !== booking.total_cost && (
                          <div className="text-xs text-gray-500">
                            (Est: ${booking.total_cost})
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusColors[booking.status]}`}>
                        {statusLabels[booking.status]}
                      </span>
                      {booking.is_upcoming && (
                        <div className="text-xs text-green-600 mt-1">Upcoming</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => openBookingModal(booking)}
                        className="text-orange-600 hover:text-orange-900 inline-flex items-center"
                      >
                        <EyeIcon className="w-4 h-4 mr-1" />
                        View
                      </button>
                      
                      <button
                        onClick={() => viewProviderDetails(booking.provider_id?._id)}
                        className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                      >
                        <UserIcon className="w-4 h-4 mr-1" />
                        Provider
                      </button>
                      
                      {booking.can_cancel && (
                        <button
                          onClick={() => openBookingModal(booking)}
                          className="text-red-600 hover:text-red-900 inline-flex items-center"
                        >
                          <XCircleIcon className="w-4 h-4 mr-1" />
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <CalendarDaysIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
          <p className="text-gray-600 mb-6">
            {filter === 'all' 
              ? "You haven't made any bookings yet."
              : `No ${filter} bookings found.`}
          </p>
          <button
            onClick={() => navigate('/providers')}
            className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
          >
            Browse Providers
          </button>
        </div>
      )}

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-90vh overflow-y-auto">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Booking Details - {selectedBooking.booking_id}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="px-6 py-4 space-y-6">
              {/* Provider Info */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Provider Information</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center space-x-4">
                    <img
                      className="h-16 w-16 rounded-full object-cover"
                      src={selectedBooking.provider_id?.profile_picture || '/api/placeholder/64/64'}
                      alt={getProviderDisplayName(selectedBooking.provider_id)}
                      onError={(e) => {
                        e.target.src = '/api/placeholder/64/64';
                      }}
                    />
                    <div>
                      <h5 className="font-semibold text-gray-900">
                        {getProviderDisplayName(selectedBooking.provider_id)}
                      </h5>
                      <p className="text-sm text-gray-600 capitalize">
                        {selectedBooking.provider_type?.replace('_', ' ')}
                      </p>
                      <div className="flex items-center mt-1">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <StarIconSolid key={star} className="w-4 h-4 text-yellow-400" />
                          ))}
                        </div>
                        <span className="ml-1 text-sm text-gray-600">4.8 (127 reviews)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Details */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Service Details</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <CalendarDaysIcon className="w-5 h-5 text-gray-400 mr-2" />
                      <span>{formatDate(selectedBooking.service_date)}</span>
                    </div>
                    <div className="flex items-center">
                      <ClockIcon className="w-5 h-5 text-gray-400 mr-2" />
                      <span>{formatTime(selectedBooking.service_time)}</span>
                    </div>
                    <div className="flex items-center">
                      <UserIcon className="w-5 h-5 text-gray-400 mr-2" />
                      <span>{selectedBooking.group_size} {selectedBooking.group_size === 1 ? 'person' : 'people'}</span>
                    </div>
                    <div className="flex items-center">
                      <ClockIcon className="w-5 h-5 text-gray-400 mr-2" />
                      <span>{selectedBooking.duration_text}</span>
                    </div>
                  </div>
                  <div className="flex items-start pt-2">
                    <MapPinIcon className="w-5 h-5 text-gray-400 mr-2 mt-0.5" />
                    <span>{selectedBooking.location}</span>
                  </div>
                </div>
              </div>

              {/* Cost Details */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Cost Details</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center">
                    <span>Total Cost:</span>
                    <span className="font-semibold text-lg">
                      ${selectedBooking.final_cost || selectedBooking.total_cost}
                    </span>
                  </div>
                  {selectedBooking.final_cost && selectedBooking.final_cost !== selectedBooking.total_cost && (
                    <div className="flex justify-between items-center text-sm text-gray-600 mt-1">
                      <span>Original Estimate:</span>
                      <span>${selectedBooking.total_cost}</span>
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mt-2">
                    Payment Status: <span className="capitalize">{selectedBooking.payment_status}</span>
                  </div>
                </div>
              </div>

              {/* Status & Response */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Booking Status</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${statusColors[selectedBooking.status]}`}>
                      {statusLabels[selectedBooking.status]}
                    </span>
                    {selectedBooking.is_upcoming && (
                      <span className="ml-2 text-sm text-green-600">Upcoming</span>
                    )}
                  </div>
                  
                  {selectedBooking.provider_response && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Provider Message:</p>
                      <p className="text-sm text-gray-600">{selectedBooking.provider_response}</p>
                    </div>
                  )}
                  
                  {selectedBooking.cancellation_reason && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Cancellation Reason:</p>
                      <p className="text-sm text-gray-600">{selectedBooking.cancellation_reason}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Special Requests */}
              {selectedBooking.special_requests && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Special Requests</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{selectedBooking.special_requests}</p>
                  </div>
                </div>
              )}

              {/* Additional Info */}
              {selectedBooking.additional_info && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Additional Information</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{selectedBooking.additional_info}</p>
                  </div>
                </div>
              )}

              {/* Cancellation Section */}
              {selectedBooking.can_cancel && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3 text-red-600">Cancel Booking</h4>
                  <div className="bg-red-50 rounded-lg p-4">
                    <p className="text-sm text-red-700 mb-3">
                      You can cancel this booking up to 24 hours before the scheduled service.
                    </p>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reason for Cancellation (Optional)
                      </label>
                      <textarea
                        value={cancellationReason}
                        onChange={(e) => setCancellationReason(e.target.value)}
                        placeholder="Please let us know why you're cancelling..."
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
              
              {selectedBooking.can_cancel && (
                <button
                  onClick={() => cancelBooking(selectedBooking._id)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-md transition-colors"
                >
                  {actionLoading ? 'Cancelling...' : 'Cancel Booking'}
                </button>
              )}
              
              <button
                onClick={() => viewProviderDetails(selectedBooking.provider_id?._id)}
                className="px-4 py-2 text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors"
              >
                View Provider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TouristBookingsTable;