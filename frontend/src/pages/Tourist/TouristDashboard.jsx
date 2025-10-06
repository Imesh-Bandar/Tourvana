import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import useUniversalBookingDashboard from '../../hooks/useUniversalBookingDashboard.js';
import UniversalBookingCard from '../../components/Booking/UniversalBookingCard.jsx';
import BookingCalendar from '../../components/Calendar/BookingCalendar';
import {
  MagnifyingGlassIcon,
  EyeIcon,
  XCircleIcon,
  StarIcon,
  CalendarIcon,
  PlusIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
  SparklesIcon,
  ListBulletIcon
} from '@heroicons/react/24/outline';

const TouristDashboard = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  if (!user || user.primary_role !== 'tourist') {
    navigate('/login');
    return null;
  }

  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);

  // Use the universal booking dashboard hook
  const {
    bookings,
    stats,
    loading,
    actionLoading,
    error,
    filters,
    updateFilters,
    resetFilters,
    performBookingAction,
    fetchBookings,
    userRole,
    isEmpty,
    quickActions
  } = useUniversalBookingDashboard({
    pageSize: 10,
    defaultFilters: {
      status: 'all',
      provider_type: 'all'
    }
  });

  const handleCancelBooking = async (booking) => {
    try {
      const result = await quickActions.cancelBooking(booking, 'Cancelled by tourist');
      if (result.success) {
        setShowCancelModal(false);
        setBookingToCancel(null);
        toast.success('Booking cancelled successfully');
      }
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const handleAddReview = async (booking) => {
    // Navigate to review page or show review modal
    navigate(`/bookings/${booking._id}/review`);
  };

  const viewDetails = async (booking) => {
    // Navigate to booking details page
    navigate(`/bookings/${booking._id}/details`);
  };

  const handleBookingAction = (actionType, booking, result) => {
    if (actionType === 'cancel') {
      setBookingToCancel(booking);
      setShowCancelModal(true);
    } else if (actionType === 'review') {
      handleAddReview(booking);
    } else if (actionType === 'view') {
      viewDetails(booking);
    }
  };

  const getStatusBadgeClass = (status) => {
    const statusStyles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      confirmed: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      completed: 'bg-blue-100 text-blue-800'
    };
    return statusStyles[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tourist Dashboard</h1>
              <p className="mt-1 text-sm text-gray-500">
                Welcome back, {user?.name}! Manage your travel bookings.
              </p>
            </div>
            <div className="mt-4 sm:mt-0 flex items-center gap-3">
              <button
                onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {viewMode === 'list' ? (
                  <>
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    Calendar View
                  </>
                ) : (
                  <>
                    <ListBulletIcon className="w-4 h-4 mr-2" />
                    List View
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ChartBarIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Bookings</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.totalBookings}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Active Bookings</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.activeBookings}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                  <dd className="text-lg font-medium text-gray-900">{stats.completedBookings}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CurrencyDollarIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Spent</dt>
                  <dd className="text-lg font-medium text-gray-900">${stats.totalSpent?.toFixed(2) || '0.00'}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={filters.search || ''}
                  onChange={(e) => updateFilters({ search: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </div>

            <select
              value={filters.status || 'all'}
              onChange={(e) => updateFilters({ status: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={filters.provider_type || 'all'}
              onChange={(e) => updateFilters({ provider_type: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Types</option>
              <option value="tour_guide">Tour Guide</option>
              <option value="food_provider">Food Provider</option>
              <option value="hotel_manager">Hotel Manager</option>
              <option value="event_manager">Event Manager</option>
            </select>

            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'calendar' ? (
          <BookingCalendar bookings={bookings} />
        ) : (
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              </div>
            ) : isEmpty ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by making your first booking!
                </p>
              </div>
            ) : (
              bookings.map((booking) => (
                <UniversalBookingCard
                  key={booking._id}
                  booking={booking}
                  userRole={userRole}
                  onAction={handleBookingAction}
                  loading={actionLoading[booking._id]}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Cancel Booking Modal */}
      {showCancelModal && bookingToCancel && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900">Cancel Booking</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Are you sure you want to cancel this booking? This action cannot be undone.
                </p>
              </div>
              <div className="flex gap-4 px-4 py-3">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setBookingToCancel(null);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmCancelBooking}
                  disabled={actionLoading[bookingToCancel._id]}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {actionLoading[bookingToCancel._id] ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TouristDashboard;

 