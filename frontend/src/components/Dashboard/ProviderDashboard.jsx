import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { 
  foodBookingAPI, 
  eventBookingAPI, 
  hotelBookingAPI, 
  tourGuideBookingAPI 
} from '../../services/api';
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  ClockIcon,
  EyeIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const ProviderDashboard = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0
  });
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user, selectedStatus]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      let response;
      
      const params = { status: selectedStatus === 'all' ? undefined : selectedStatus };

      switch (user.primary_role) {
        case 'food_provider':
          response = await foodBookingAPI.getProviderBookings(params);
          break;
        case 'event_manager':
          response = await eventBookingAPI.getManagerBookings(params);
          break;
        case 'hotel_manager':
          response = await hotelBookingAPI.getManagerBookings(params);
          break;
        case 'tour_guide':
          response = await tourGuideBookingAPI.getGuideBookings(params);
          break;
        default:
          return;
      }

      if (response.success) {
        setBookings(response.data.bookings);
        calculateStats(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (bookingsList) => {
    const stats = {
      total: bookingsList.length,
      pending: bookingsList.filter(b => b.status === 'pending').length,
      confirmed: bookingsList.filter(b => b.status === 'confirmed').length,
      completed: bookingsList.filter(b => b.status === 'completed').length
    };
    setStats(stats);
  };

  const handleAccept = async (bookingId) => {
    try {
      let response;
      const data = {
        status: 'confirmed',
        [`${getResponseField()}`]: 'Booking accepted! Looking forward to serving you.'
      };

      switch (user.primary_role) {
        case 'food_provider':
          response = await foodBookingAPI.updateStatus(bookingId, data);
          break;
        case 'event_manager':
          response = await eventBookingAPI.updateStatus(bookingId, data);
          break;
        case 'hotel_manager':
          response = await hotelBookingAPI.updateStatus(bookingId, data);
          break;
        case 'tour_guide':
          response = await tourGuideBookingAPI.updateStatus(bookingId, data);
          break;
      }

      if (response.success) {
        fetchBookings();
        alert('Booking accepted successfully!');
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Failed to accept booking');
    }
  };

  const handleReject = async (bookingId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;

    try {
      let response;
      const data = {
        status: 'rejected',
        [`${getResponseField()}`]: reason
      };

      switch (user.primary_role) {
        case 'food_provider':
          response = await foodBookingAPI.updateStatus(bookingId, data);
          break;
        case 'event_manager':
          response = await eventBookingAPI.updateStatus(bookingId, data);
          break;
        case 'hotel_manager':
          response = await hotelBookingAPI.updateStatus(bookingId, data);
          break;
        case 'tour_guide':
          response = await tourGuideBookingAPI.updateStatus(bookingId, data);
          break;
      }

      if (response.success) {
        fetchBookings();
        alert('Booking rejected');
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Failed to reject booking');
    }
  };

  const handleCancel = async (bookingId) => {
    const reason = prompt('Please enter reason for cancellation:');
    if (!reason) return;

    try {
      let response;
      const data = {
        status: 'cancelled',
        [`${getResponseField()}`]: reason
      };

      switch (user.primary_role) {
        case 'food_provider':
          response = await foodBookingAPI.updateStatus(bookingId, data);
          break;
        case 'event_manager':
          response = await eventBookingAPI.updateStatus(bookingId, data);
          break;
        case 'hotel_manager':
          response = await hotelBookingAPI.updateStatus(bookingId, data);
          break;
        case 'tour_guide':
          response = await tourGuideBookingAPI.updateStatus(bookingId, data);
          break;
      }

      if (response.success) {
        fetchBookings();
        alert('Booking cancelled');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      alert('Failed to cancel booking');
    }
  };

  const getResponseField = () => {
    switch (user.primary_role) {
      case 'food_provider':
        return 'provider_response';
      case 'event_manager':
        return 'manager_response';
      case 'hotel_manager':
        return 'manager_response';
      case 'tour_guide':
        return 'guide_response';
      default:
        return 'response';
    }
  };

  const viewDetails = async (bookingId) => {
    try {
      let response;
      
      switch (user.primary_role) {
        case 'food_provider':
          response = await foodBookingAPI.getBookingDetails(bookingId);
          break;
        case 'event_manager':
          response = await eventBookingAPI.getBookingDetails(bookingId);
          break;
        case 'hotel_manager':
          response = await hotelBookingAPI.getBookingDetails(bookingId);
          break;
        case 'tour_guide':
          response = await tourGuideBookingAPI.getBookingDetails(bookingId);
          break;
      }

      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowDetails(true);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      alert('Failed to load booking details');
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'completed':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'cancelled':
      case 'rejected':
        return `${baseClass} bg-red-100 text-red-800`;
      case 'in_progress':
      case 'checked_in':
        return `${baseClass} bg-purple-100 text-purple-800`;
      default:
        return `${baseClass} bg-gray-100 text-gray-800`;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getBookingLabel = () => {
    switch (user.primary_role) {
      case 'food_provider':
        return 'Orders';
      case 'event_manager':
        return 'Event Bookings';
      case 'hotel_manager':
        return 'Room Bookings';
      case 'tour_guide':
        return 'Tour Bookings';
      default:
        return 'Bookings';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Provider Dashboard</h1>
        <p className="text-gray-600">Manage your {getBookingLabel().toLowerCase()}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total {getBookingLabel()}</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <ChartBarIcon className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <ClockIcon className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">{stats.confirmed}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Completed</p>
              <p className="text-3xl font-bold text-blue-600">{stats.completed}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedStatus === status
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Booking ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                    No bookings found
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {booking.booking_number || booking.order_number || booking._id.slice(-8)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {booking.tourist_id?.name || booking.contact_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {booking.tourist_id?.email || booking.contact_email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(booking.booking_date || booking.start_date || booking.check_in_date || booking.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ${booking.total_amount?.toFixed(2) || '0.00'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={getStatusBadgeClass(booking.status)}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewDetails(booking._id)}
                          className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <EyeIcon className="w-5 h-5" />
                        </button>
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAccept(booking._id)}
                              className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg transition-colors"
                              title="Accept"
                            >
                              <CheckCircleIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => handleReject(booking._id)}
                              className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition-colors"
                              title="Reject"
                            >
                              <XCircleIcon className="w-5 h-5" />
                            </button>
                          </>
                        )}
                        {['confirmed', 'in_progress', 'checked_in'].includes(booking.status) && (
                          <button
                            onClick={() => handleCancel(booking._id)}
                            className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancel Booking"
                          >
                            <XCircleIcon className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {showDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Booking Number</label>
                <p className="text-lg font-semibold text-gray-900">
                  {selectedBooking.booking_number || selectedBooking.order_number}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Customer</label>
                  <p className="text-gray-900">{selectedBooking.tourist_id?.name || selectedBooking.contact_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contact</label>
                  <p className="text-gray-900">{selectedBooking.contact_phone}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Total Amount</label>
                <p className="text-2xl font-bold text-orange-500">
                  ${selectedBooking.total_amount?.toFixed(2) || '0.00'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Status</label>
                <p>
                  <span className={getStatusBadgeClass(selectedBooking.status)}>
                    {selectedBooking.status}
                  </span>
                </p>
              </div>

              {selectedBooking.special_requests && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Special Requests</label>
                  <p className="text-gray-900">{selectedBooking.special_requests}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
                {selectedBooking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleAccept(selectedBooking._id);
                        setShowDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => {
                        handleReject(selectedBooking._id);
                        setShowDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Reject
                    </button>
                  </>
                )}
                {['confirmed', 'in_progress', 'checked_in'].includes(selectedBooking.status) && (
                  <button
                    onClick={() => {
                      handleCancel(selectedBooking._id);
                      setShowDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderDashboard;