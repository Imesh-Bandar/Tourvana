import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import {
  CalendarDaysIcon,
  ClockIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChatBubbleLeftRightIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { providerBookingAPI } from '../../services/api';

const ProviderBookingsTable = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useState('all');
  const [responseText, setResponseText] = useState('');
  const [finalCost, setFinalCost] = useState('');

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

  // Fetch provider bookings only (providers cannot see tourist bookings from other providers)
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Ensure only providers can access this data
      if (!user || user.role === 'tourist') {
        setError('Access denied: Only service providers can view booking data');
        setLoading(false);
        return;
      }

      // Fetch bookings for the current provider only using the correct API
      const params = {
        status: filter === 'all' ? undefined : filter,
        limit: 50
      };
      
      const response = await providerBookingAPI.getProviderBookings(params);

      if (response.success) {
        // Ensure we only show bookings for this provider (backend should handle this)
        const providerBookings = response.data || [];
        setBookings(providerBookings);
      } else {
        throw new Error(response.message || 'Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(error.message || 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Confirm booking
  const confirmBooking = async (bookingId) => {
    try {
      setActionLoading(true);
      
      const payload = {
        provider_response: responseText,
        final_cost: finalCost ? parseFloat(finalCost) : undefined
      };

      const response = await providerBookingAPI.approveBooking(bookingId, payload);

      if (response.success) {
        // Update booking in state
        setBookings(prev => prev.map(booking => 
          booking._id === bookingId 
            ? { ...booking, status: 'confirmed', provider_response: responseText, final_cost: parseFloat(finalCost) || booking.total_cost }
            : booking
        ));
        
        setShowModal(false);
        setSelectedBooking(null);
        setResponseText('');
        setFinalCost('');
        
        alert('Booking confirmed successfully!');
      } else {
        throw new Error(response.message || 'Failed to confirm booking');
      }
    } catch (error) {
      console.error('Error confirming booking:', error);
      alert(error.response?.data?.message || error.message || 'Failed to confirm booking');
    } finally {
      setActionLoading(false);
    }
  };

  // Reject booking
  const rejectBooking = async (bookingId) => {
    try {
      setActionLoading(true);
      
      const payload = {
        provider_response: responseText || 'Unfortunately, this booking is not available.'
      };

      const response = await providerBookingAPI.rejectBooking(bookingId, payload);

      if (response.success) {
        // Update booking in state
        setBookings(prev => prev.map(booking => 
          booking._id === bookingId 
            ? { ...booking, status: 'rejected', provider_response: responseText }
            : booking
        ));
        
        setShowModal(false);
        setSelectedBooking(null);
        setResponseText('');
        
        alert('Booking rejected.');
      } else {
        throw new Error(response.message || 'Failed to reject booking');
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert(error.response?.data?.message || error.message || 'Failed to reject booking');
    } finally {
      setActionLoading(false);
    }
  };

  // Open booking details modal
  const openBookingModal = (booking) => {
    setSelectedBooking(booking);
    setFinalCost(booking.final_cost || booking.total_cost);
    setResponseText(booking.provider_response || '');
    setShowModal(true);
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

  useEffect(() => {
    if (user && ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'].includes(user.role)) {
      fetchBookings();
    }
  }, [user, filter]);

  if (!user || !['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'].includes(user.role)) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">This section is only available for service providers.</p>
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
        <h2 className="text-2xl font-bold text-gray-900">Booking Requests</h2>
        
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
                    Customer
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
                            src={booking.tourist_id?.profile_picture || '/api/placeholder/40/40'}
                            alt={booking.tourist_id?.name}
                            onError={(e) => {
                              e.target.src = '/api/placeholder/40/40';
                            }}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {booking.tourist_id?.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {booking.contact_email}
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
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => openBookingModal(booking)}
                        className="text-orange-600 hover:text-orange-900 inline-flex items-center"
                      >
                        <EyeIcon className="w-4 h-4 mr-1" />
                        View
                      </button>
                      
                      {booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => openBookingModal(booking)}
                            className="text-green-600 hover:text-green-900 inline-flex items-center"
                          >
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                            Confirm
                          </button>
                          <button
                            onClick={() => openBookingModal(booking)}
                            className="text-red-600 hover:text-red-900 inline-flex items-center"
                          >
                            <XCircleIcon className="w-4 h-4 mr-1" />
                            Reject
                          </button>
                        </>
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
          <p className="text-gray-600">
            {filter === 'all' 
              ? "You haven't received any booking requests yet."
              : `No ${filter} bookings found.`}
          </p>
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
              {/* Customer Info */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Customer Information</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex items-center">
                    <UserIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span className="font-medium">{selectedBooking.tourist_id?.name}</span>
                  </div>
                  <div className="flex items-center">
                    <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span>{selectedBooking.contact_email}</span>
                  </div>
                  <div className="flex items-center">
                    <PhoneIcon className="w-5 h-5 text-gray-400 mr-2" />
                    <span>{selectedBooking.contact_number}</span>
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

              {/* Response Section (for pending bookings) */}
              {selectedBooking.status === 'pending' && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Your Response</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Final Cost (Optional)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-gray-500">$</span>
                        <input
                          type="number"
                          value={finalCost}
                          onChange={(e) => setFinalCost(e.target.value)}
                          placeholder={selectedBooking.total_cost}
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Leave empty to use estimated cost: ${selectedBooking.total_cost}
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message to Customer
                      </label>
                      <textarea
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        placeholder="Add any additional information for the customer..."
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Provider Response (for responded bookings) */}
              {selectedBooking.provider_response && selectedBooking.status !== 'pending' && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Your Response</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{selectedBooking.provider_response}</p>
                    {selectedBooking.provider_response_date && (
                      <p className="text-xs text-gray-500 mt-2">
                        Responded on {formatDate(selectedBooking.provider_response_date)}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            {selectedBooking.status === 'pending' && (
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => rejectBooking(selectedBooking._id)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-md transition-colors"
                >
                  {actionLoading ? 'Processing...' : 'Reject'}
                </button>
                <button
                  onClick={() => confirmBooking(selectedBooking._id)}
                  disabled={actionLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 rounded-md transition-colors"
                >
                  {actionLoading ? 'Processing...' : 'Confirm Booking'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderBookingsTable;