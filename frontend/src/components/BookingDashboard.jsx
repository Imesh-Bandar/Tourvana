import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import BookingCard from './BookingCard';
import BookingStats from './BookingStats';
import BookingFilters from './BookingFilters';
import LoadingSpinner from './LoadingSpinner';

const BookingDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [allBookings, setAllBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    bookingType: 'all',
    dateRange: 'all'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0
  });

  // Determine if user is a provider
  const isProvider = ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].includes(user?.primary_role);
  const isTourist = user?.primary_role === 'tourist';

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (filters.status !== 'all' || filters.bookingType !== 'all') {
      fetchAllBookings();
    }
  }, [filters]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const endpoint = isProvider 
        ? '/api/v1/unified-bookings/provider/dashboard'
        : '/api/v1/unified-bookings/tourist/dashboard';
      
      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();
      setDashboardData(data.data);
      setFilteredBookings(data.data.recent_bookings || []);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllBookings = async (page = 1) => {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      });

      if (filters.status !== 'all') queryParams.append('status', filters.status);
      if (filters.bookingType !== 'all') queryParams.append('booking_type', filters.bookingType);

      const endpoint = isProvider 
        ? `/api/v1/unified-bookings/provider/all?${queryParams}`
        : `/api/v1/unified-bookings/tourist/all?${queryParams}`;
      
      const response = await fetch(endpoint, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }

      const data = await response.json();
      setAllBookings(data.data.bookings || []);
      setFilteredBookings(data.data.bookings || []);
      setPagination(data.data.pagination || { currentPage: 1, totalPages: 1, totalCount: 0 });
    } catch (err) {
      setError(err.message);
      console.error('Bookings fetch error:', err);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleBookingAction = async (bookingId, bookingType, action, data = {}) => {
    try {
      const response = await fetch(`/api/v1/booking-actions/${bookingType}/${bookingId}/${action}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`Failed to ${action} booking`);
      }

      const result = await response.json();
      
      // Refresh the dashboard data
      await fetchDashboardData();
      
      // If we're viewing filtered results, refresh those too
      if (filters.status !== 'all' || filters.bookingType !== 'all') {
        await fetchAllBookings(pagination.currentPage);
      }

      return result;
    } catch (err) {
      console.error(`Booking ${action} error:`, err);
      throw err;
    }
  };

  const handlePageChange = (page) => {
    fetchAllBookings(page);
  };

  const getBookingTypeIcon = (bookingType) => {
    const icons = {
      tour_guide: '🗺️',
      food_menu: '🍽️',
      food_package: '🍱',
      event_ticket: '🎫',
      hotel: '🏨',
      food_provider: '🍽️',
      event_manager: '🎫',
      hotel_manager: '🏨',
      provider: '🏢',
      provider_booking: '🏢'
    };
    return icons[bookingType] || '📋';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      approved: 'bg-blue-100 text-blue-800', // For ProviderBooking
      confirmed: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      completed: 'bg-purple-100 text-purple-800',
      preparing: 'bg-orange-100 text-orange-800',
      ready: 'bg-teal-100 text-teal-800',
      delivered: 'bg-indigo-100 text-indigo-800',
      checked_in: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">❌</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Dashboard</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {isProvider ? 'Provider Dashboard' : 'My Bookings'}
          </h1>
          <p className="text-gray-600 mt-2">
            {isProvider 
              ? 'Manage your bookings and track your business'
              : 'Track all your travel bookings in one place'
            }
          </p>
        </div>

        {/* Statistics */}
        {dashboardData && (
          <BookingStats 
            statistics={dashboardData.statistics} 
            overallStats={dashboardData.overall_stats}
            isProvider={isProvider}
          />
        )}

        {/* Filters */}
        <BookingFilters 
          filters={filters}
          onFilterChange={handleFilterChange}
          isProvider={isProvider}
        />

        {/* Bookings List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {filters.status === 'all' && filters.bookingType === 'all' 
                ? 'Recent Bookings' 
                : 'Filtered Bookings'
              }
            </h2>
            <p className="text-sm text-gray-600">
              {filteredBookings.length} booking{filteredBookings.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredBookings.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="text-gray-400 text-4xl mb-4">📋</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
                <p className="text-gray-600">
                  {filters.status !== 'all' || filters.bookingType !== 'all'
                    ? 'Try adjusting your filters to see more results.'
                    : isProvider 
                      ? 'You haven\'t received any bookings yet.'
                      : 'You haven\'t made any bookings yet.'
                  }
                </p>
              </div>
            ) : (
              filteredBookings.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  isProvider={isProvider}
                  onAction={handleBookingAction}
                  getBookingTypeIcon={getBookingTypeIcon}
                  getStatusColor={getStatusColor}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing page {pagination.currentPage} of {pagination.totalPages} 
                  ({pagination.totalCount} total bookings)
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingDashboard;