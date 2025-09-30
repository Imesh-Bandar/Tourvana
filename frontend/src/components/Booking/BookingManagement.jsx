import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  CalendarDaysIcon,
  UserIcon,
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const BookingManagement = ({ userRole }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [stats, setStats] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseData, setResponseData] = useState({
    action: '',
    provider_response: '',
    final_price: ''
  });

  useEffect(() => {
    fetchBookings();
    if (userRole !== 'tourist') {
      fetchStats();
    }
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const endpoint = userRole === 'tourist' 
        ? '/api/v1/provider-bookings/tourist/my-bookings'
        : '/api/v1/provider-bookings/provider/my-bookings';
      
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await api.get(endpoint, { params });
      
      setBookings(response.data.data || []);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/v1/provider-bookings/provider/stats');
      setStats(response.data.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleApproveBooking = (booking) => {
    setSelectedBooking(booking);
    setResponseData({
      action: 'approve',
      provider_response: '',
      final_price: booking.estimated_price || ''
    });
    setShowResponseModal(true);
  };

  const handleRejectBooking = (booking) => {
    setSelectedBooking(booking);
    setResponseData({
      action: 'reject',
      provider_response: '',
      final_price: ''
    });
    setShowResponseModal(true);
  };

  const submitResponse = async () => {
    try {
      const endpoint = responseData.action === 'approve'
        ? `/api/v1/provider-bookings/${selectedBooking._id}/approve`
        : `/api/v1/provider-bookings/${selectedBooking._id}/reject`;

      const data = {
        provider_response: responseData.provider_response
      };

      if (responseData.action === 'approve' && responseData.final_price) {
        data.final_price = parseFloat(responseData.final_price);
      }

      await api.put(endpoint, data);
      
      setShowResponseModal(false);
      setSelectedBooking(null);
      setResponseData({ action: '', provider_response: '', final_price: '' });
      fetchBookings();
      if (userRole !== 'tourist') {
        fetchStats();
      }
    } catch (err) {
      console.error('Error responding to booking:', err);
      alert('Failed to respond to booking. Please try again.');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.delete(`/api/v1/provider-bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (err) {
      console.error('Error cancelling booking:', err);
      alert('Failed to cancel booking. Please try again.');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      completed: 'bg-blue-100 text-blue-800'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards - Only for providers */}
      {userRole !== 'tourist' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-sm text-gray-600">Total Bookings</div>
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow p-4">
            <div className="text-sm text-yellow-700">Pending</div>
            <div className="text-2xl font-bold text-yellow-900">{stats.pending}</div>
          </div>
          <div className="bg-green-50 rounded-lg shadow p-4">
            <div className="text-sm text-green-700">Approved</div>
            <div className="text-2xl font-bold text-green-900">{stats.approved}</div>
          </div>
          <div className="bg-red-50 rounded-lg shadow p-4">
            <div className="text-sm text-red-700">Rejected</div>
            <div className="text-2xl font-bold text-red-900">{stats.rejected}</div>
          </div>
          <div className="bg-blue-50 rounded-lg shadow p-4">
            <div className="text-sm text-blue-700">Completed</div>
            <div className="text-2xl font-bold text-blue-900">{stats.completed}</div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {['all', 'pending', 'approved', 'rejected', 'cancelled', 'completed'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  filter === tab
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>

        {/* Bookings List */}
        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {bookings.length === 0 ? (
            <div className="text-center py-12">
              <InformationCircleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filter === 'all' 
                  ? 'You don\'t have any bookings yet.'
                  : `No ${filter} bookings at the moment.`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {userRole === 'tourist' 
                            ? (booking.provider_id?.name || 'Provider')
                            : (booking.tourist_id?.name || 'Tourist')}
                        </h3>
                        {getStatusBadge(booking.status)}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                        <div className="flex items-center">
                          <CalendarDaysIcon className="w-4 h-4 mr-2" />
                          <span>{formatDate(booking.booking_date)}</span>
                        </div>
                        {booking.start_time && (
                          <div className="flex items-center">
                            <ClockIcon className="w-4 h-4 mr-2" />
                            <span>{booking.start_time} - {booking.end_time}</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <UserIcon className="w-4 h-4 mr-2" />
                          <span>{booking.number_of_people} {booking.number_of_people > 1 ? 'people' : 'person'}</span>
                        </div>
                        {booking.location && (
                          <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 mr-2" />
                            <span>{booking.location}</span>
                          </div>
                        )}
                        <div className="flex items-center">
                          <PhoneIcon className="w-4 h-4 mr-2" />
                          <span>{booking.contact_phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {booking.special_requests && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Special Requests:</span> {booking.special_requests}
                      </p>
                    </div>
                  )}

                  {booking.provider_response && (
                    <div className={`mb-4 p-3 rounded-lg ${
                      booking.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">Provider Response:</span> {booking.provider_response}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-600">
                      {booking.final_price > 0 && (
                        <span className="font-semibold text-gray-900">
                          Final Price: ${booking.final_price}
                        </span>
                      )}
                      {booking.estimated_price > 0 && booking.final_price === 0 && (
                        <span>
                          Estimated: ${booking.estimated_price}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* Provider actions */}
                      {userRole !== 'tourist' && booking.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveBooking(booking)}
                            className="flex items-center gap-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                          >
                            <CheckCircleIcon className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectBooking(booking)}
                            className="flex items-center gap-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                          >
                            <XCircleIcon className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}

                      {/* Tourist actions */}
                      {userRole === 'tourist' && ['pending', 'approved'].includes(booking.status) && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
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
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {responseData.action === 'approve' ? 'Approve Booking' : 'Reject Booking'}
            </h3>
            
            <div className="space-y-4">
              {responseData.action === 'approve' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Final Price (optional)
                  </label>
                  <input
                    type="number"
                    value={responseData.final_price}
                    onChange={(e) => setResponseData(prev => ({ ...prev, final_price: e.target.value }))}
                    placeholder="Enter final price"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response Message
                </label>
                <textarea
                  value={responseData.provider_response}
                  onChange={(e) => setResponseData(prev => ({ ...prev, provider_response: e.target.value }))}
                  rows="4"
                  placeholder={`Add a message for the tourist...`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                ></textarea>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={() => {
                  setShowResponseModal(false);
                  setSelectedBooking(null);
                  setResponseData({ action: '', provider_response: '', final_price: '' });
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitResponse}
                className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors ${
                  responseData.action === 'approve'
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                Confirm {responseData.action === 'approve' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingManagement;