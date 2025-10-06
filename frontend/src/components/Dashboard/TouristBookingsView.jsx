import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { providerBookingAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  EyeIcon,
  XCircleIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  PlusIcon,
  DocumentArrowDownIcon
} from '@heroicons/react/24/outline';
import BookingDetailsModal from '../Booking/BookingDetailsModal';
import { 
  getBookingStatusConfig, 
  formatBookingDate, 
  formatBookingTime,
  generateBatchBookingPDF 
} from '../../utils/bookingHelpers';

/**
 * TouristBookingsView Component
 * 
 * A comprehensive bookings view for tourists to manage their booking requests.
 * Features filtering, search, and detailed booking views with PDF download.
 */
const TouristBookingsView = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  // State Management
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Filter & Search State
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
    provider_type: '',
    page: 1,
    limit: 10
  });
  
  // Pagination State
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10
  });

  // Fetch bookings
  useEffect(() => {
    fetchBookings();
  }, [filters.status, filters.page]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      // Ensure only tourists can access their booking data
      if (!user || user.role !== 'tourist') {
        setError('Access denied: Only tourists can view this booking data');
        setLoading(false);
        return;
      }

      const params = {
        status: filters.status === 'all' ? undefined : filters.status,
        page: filters.page,
        limit: filters.limit
      };

      const response = await providerBookingAPI.getTouristBookings(params);

      if (response.success) {
        setBookings(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(error.message || 'Failed to load bookings');
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  // Open booking modal
  const openBookingModal = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedBooking(null);
  };

  // Cancel booking
  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      setActionLoading(true);
      const response = await providerBookingAPI.cancelBooking(bookingId);

      if (response.success) {
        toast.success('Booking cancelled successfully');
        fetchBookings(); // Refresh the list
        closeModal();
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error(error.message || 'Failed to cancel booking');
    } finally {
      setActionLoading(false);
    }
  };

  // Download all bookings as PDF
  const handleDownloadAllPDF = async () => {
    try {
      toast.loading('Generating PDF...');
      await generateBatchBookingPDF(bookings, 'tourist');
      toast.dismiss();
      toast.success('PDF downloaded successfully!');
    } catch (error) {
      toast.dismiss();
      console.error('Error downloading PDF:', error);
      toast.error('Failed to download PDF');
    }
  };

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : value
    }));
  };

  // Navigate to new booking
  const handleNewBooking = () => {
    navigate('/tourist/book-service');
  };

  // Render loading state
  if (loading && bookings.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  const statusConfig = getBookingStatusConfig;

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
            <p className="text-gray-600 mt-1">View and manage your booking requests</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleDownloadAllPDF}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              disabled={bookings.length === 0}
            >
              <DocumentArrowDownIcon className="w-5 h-5" />
              Download All
            </button>
            <button
              onClick={handleNewBooking}
              className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              New Booking
            </button>
            <button
              onClick={fetchBookings}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ArrowPathIcon className="w-5 h-5" />
              Refresh
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <FunnelIcon className="w-5 h-5 text-gray-400" />
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
          <button
            onClick={fetchBookings}
            className="mt-2 text-red-600 hover:text-red-800 font-medium"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Bookings Grid */}
      {bookings.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => {
              const status = statusConfig(booking.status);
              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-200"
                >
                  {/* Status Banner */}
                  <div className={`h-2 ${status.badgeClass}`}></div>
                  
                  {/* Card Content */}
                  <div className="p-6">
                    {/* Status Badge */}
                    <div className="flex items-center justify-between mb-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                        <span className="mr-1">{status.icon}</span>
                        {status.label}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatBookingDate(booking.booking_date)}
                      </span>
                    </div>

                    {/* Provider Info */}
                    {booking.provider_id && (
                      <div className="mb-4 pb-4 border-b border-gray-200">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mr-3">
                            <UserIcon className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{booking.provider_id.name || 'Provider'}</p>
                            <p className="text-xs text-gray-500 capitalize">{booking.provider_type?.replace('_', ' ')}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Booking Details */}
                    <div className="space-y-3 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{formatBookingDate(booking.booking_date)}</span>
                      </div>
                      
                      {booking.start_time && (
                        <div className="flex items-center text-sm text-gray-600">
                          <ClockIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <span>{formatBookingTime(booking.start_time)}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center text-sm text-gray-600">
                        <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
                        <span>{booking.number_of_people} {booking.number_of_people === 1 ? 'guest' : 'guests'}</span>
                      </div>
                      
                      {booking.location && (
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPinIcon className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="truncate">{booking.location}</span>
                        </div>
                      )}
                    </div>

                    {/* Price */}
                    <div className="bg-orange-50 rounded-lg p-3 mb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Total Amount</span>
                        <div className="flex items-center">
                          <CurrencyDollarIcon className="w-4 h-4 text-orange-600 mr-1" />
                          <span className="text-lg font-bold text-orange-600">
                            ${(booking.final_price || booking.estimated_price || 0).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => openBookingModal(booking)}
                        className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-2 font-medium"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Details
                      </button>
                      
                      {(booking.status === 'pending' || booking.status === 'approved') && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          disabled={actionLoading}
                          className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          title="Cancel Booking"
                        >
                          <XCircleIcon className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="bg-white rounded-lg shadow-sm px-6 py-4 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing <span className="font-medium">{((pagination.currentPage - 1) * pagination.pageSize) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(pagination.currentPage * pagination.pageSize, pagination.totalCount)}</span> of{' '}
                <span className="font-medium">{pagination.totalCount}</span> bookings
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleFilterChange('page', pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-700">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => handleFilterChange('page', pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CalendarIcon className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Bookings Found</h3>
          <p className="text-gray-600 mb-6">
            {filters.status === 'all' 
              ? "You haven't made any booking requests yet."
              : `No ${filters.status} bookings found.`}
          </p>
          <button
            onClick={handleNewBooking}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium inline-flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Create Your First Booking
          </button>
        </div>
      )}

      {/* Booking Details Modal */}
      {showModal && selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={closeModal}
          userRole="tourist"
          onAction={(action) => {
            if (action === 'cancel') {
              handleCancelBooking(selectedBooking._id);
            }
          }}
        />
      )}
    </div>
  );
};

export default TouristBookingsView;
