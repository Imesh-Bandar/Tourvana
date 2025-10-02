import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { providerBookingAPI } from '../../services/api';
import toast from 'react-hot-toast';
import {
  CalendarIcon,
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
  FunnelIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  DocumentArrowDownIcon
} from '@heroicons/react/24/outline';
import BookingDetailsModal from '../Booking/BookingDetailsModal';

/**
 * ProviderOrdersTab Component
 * 
 * A comprehensive orders/bookings management dashboard for service providers.
 * Allows providers to view, accept, reject, and manage booking requests.
 * 
 * Features:
 * - View all bookings with filtering
 * - Accept/Reject booking requests
 * - Update final pricing
 * - Add provider responses
 * - Real-time status updates
 * - Search and filter functionality
 */
const ProviderOrdersTab = () => {
  const { user } = useContext(AuthContext);
  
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
  
  // Modal State
  const [modalMode, setModalMode] = useState('view'); // 'view', 'approve', 'reject'
  const [responseText, setResponseText] = useState('');
  const [finalPrice, setFinalPrice] = useState('');
  
  // Pagination State
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    pageSize: 10
  });

  // Status configuration
  const statusConfig = {
    pending: {
      label: 'Pending',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      icon: '⏳'
    },
    approved: {
      label: 'Approved',
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: '✓'
    },
    rejected: {
      label: 'Rejected',
      color: 'bg-red-100 text-red-800 border-red-200',
      icon: '✗'
    },
    cancelled: {
      label: 'Cancelled',
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: '⊘'
    },
    completed: {
      label: 'Completed',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: '★'
    }
  };

  // Fetch bookings
  useEffect(() => {
    fetchBookings();
  }, [filters.status, filters.page]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        status: filters.status === 'all' ? undefined : filters.status,
        page: filters.page,
        limit: filters.limit
      };

      const response = await providerBookingAPI.getProviderBookings(params);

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
  const openBookingModal = (booking, mode = 'view') => {
    setSelectedBooking(booking);
    setModalMode(mode);
    setFinalPrice(booking.final_price || booking.estimated_price || '');
    setResponseText(booking.provider_response || '');
    
    // If mode is 'view', use the detailed modal, otherwise use action modal
    if (mode === 'view') {
      setShowModal(true);
    } else {
      setShowModal(true);
    }
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedBooking(null);
    setModalMode('view');
    setResponseText('');
    setFinalPrice('');
  };

  // Approve booking
  const handleApproveBooking = async () => {
    if (!selectedBooking) return;

    try {
      setActionLoading(true);

      const data = {
        provider_response: responseText || 'Your booking has been approved!',
        final_price: finalPrice ? parseFloat(finalPrice) : undefined
      };

      const response = await providerBookingAPI.approveBooking(selectedBooking._id, data);

      if (response.success) {
        toast.success('Booking approved successfully!');
        
        // Update booking in list
        setBookings(prev => prev.map(b => 
          b._id === selectedBooking._id 
            ? { ...b, status: 'approved', provider_response: data.provider_response, final_price: data.final_price }
            : b
        ));
        
        closeModal();
        fetchBookings(); // Refresh the list
      }
    } catch (error) {
      console.error('Error approving booking:', error);
      toast.error(error.message || 'Failed to approve booking');
    } finally {
      setActionLoading(false);
    }
  };

  // Reject booking
  const handleRejectBooking = async () => {
    if (!selectedBooking) return;

    try {
      setActionLoading(true);

      const data = {
        provider_response: responseText || 'Unfortunately, we cannot accommodate your booking at this time.'
      };

      const response = await providerBookingAPI.rejectBooking(selectedBooking._id, data);

      if (response.success) {
        toast.success('Booking rejected');
        
        // Update booking in list
        setBookings(prev => prev.map(b => 
          b._id === selectedBooking._id 
            ? { ...b, status: 'rejected', provider_response: data.provider_response }
            : b
        ));
        
        closeModal();
        fetchBookings(); // Refresh the list
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      toast.error(error.message || 'Failed to reject booking');
    } finally {
      setActionLoading(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time
  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return timeString;
    }
  };

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: key !== 'page' ? 1 : value // Reset to page 1 when changing filters
    }));
  };

  // Render loading state
  if (loading && bookings.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Booking Orders</h2>
            <p className="text-gray-600 mt-1">Manage your booking requests and orders</p>
          </div>
          <button
            onClick={fetchBookings}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            <ArrowPathIcon className="w-5 h-5" />
            Refresh
          </button>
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

      {/* Bookings Table */}
      {bookings.length > 0 ? (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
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
                {bookings.map((booking) => {
                  const status = statusConfig[booking.status] || statusConfig.pending;
                  return (
                    <tr key={booking._id} className="hover:bg-gray-50">
                      {/* Customer */}
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                              <UserIcon className="w-6 h-6 text-orange-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.contact_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.contact_email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center mb-1">
                            <CalendarIcon className="w-4 h-4 text-gray-400 mr-1" />
                            {formatDate(booking.booking_date)}
                          </div>
                          {booking.start_time && (
                            <div className="flex items-center text-gray-600">
                              <ClockIcon className="w-4 h-4 text-gray-400 mr-1" />
                              {formatTime(booking.start_time)}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Details */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center mb-1">
                            <UserIcon className="w-4 h-4 text-gray-400 mr-1" />
                            {booking.number_of_people} {booking.number_of_people === 1 ? 'person' : 'people'}
                          </div>
                          {booking.location && (
                            <div className="flex items-center text-gray-600">
                              <MapPinIcon className="w-4 h-4 text-gray-400 mr-1" />
                              <span className="truncate max-w-32">{booking.location}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          <div className="flex items-center font-semibold text-gray-900">
                            <CurrencyDollarIcon className="w-4 h-4 text-gray-400 mr-1" />
                            ${booking.final_price || booking.estimated_price || 0}
                          </div>
                          {booking.final_price && booking.final_price !== booking.estimated_price && (
                            <div className="text-xs text-gray-500">
                              (Est: ${booking.estimated_price})
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                          <span className="mr-1">{status.icon}</span>
                          {status.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => openBookingModal(booking, 'view')}
                          className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                          title="View Details"
                        >
                          <EyeIcon className="w-4 h-4 mr-1" />
                          View
                        </button>
                        
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => openBookingModal(booking, 'approve')}
                              className="text-green-600 hover:text-green-900 inline-flex items-center"
                              title="Approve Booking"
                            >
                              <CheckCircleIcon className="w-4 h-4 mr-1" />
                              Accept
                            </button>
                            <button
                              onClick={() => openBookingModal(booking, 'reject')}
                              className="text-red-600 hover:text-red-900 inline-flex items-center"
                              title="Reject Booking"
                            >
                              <XCircleIcon className="w-4 h-4 mr-1" />
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing <span className="font-medium">{((pagination.currentPage - 1) * pagination.pageSize) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(pagination.currentPage * pagination.pageSize, pagination.totalCount)}</span> of{' '}
                <span className="font-medium">{pagination.totalCount}</span> results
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
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CalendarIcon className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Bookings Found</h3>
          <p className="text-gray-600">
            {filters.status === 'all' 
              ? "You haven't received any booking requests yet."
              : `No ${filters.status} bookings found.`}
          </p>
        </div>
      )}

      {/* Booking Details Modal - View Mode */}
      {showModal && selectedBooking && modalMode === 'view' && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={closeModal}
          userRole="provider"
        />
      )}

      {/* Booking Action Modal - Approve/Reject Mode */}
      {showModal && selectedBooking && modalMode !== 'view' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {modalMode === 'approve' ? 'Approve Booking' : modalMode === 'reject' ? 'Reject Booking' : 'Booking Details'}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Booking ID: {selectedBooking._id?.slice(-8).toUpperCase()}
                  </p>
                </div>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="px-6 py-4 space-y-6">
              {/* Customer Information */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Customer Information</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <div className="flex items-center">
                    <UserIcon className="w-5 h-5 text-gray-400 mr-3" />
                    <span className="font-medium">{selectedBooking.contact_name}</span>
                  </div>
                  <div className="flex items-center">
                    <EnvelopeIcon className="w-5 h-5 text-gray-400 mr-3" />
                    <span className="text-gray-700">{selectedBooking.contact_email}</span>
                  </div>
                  <div className="flex items-center">
                    <PhoneIcon className="w-5 h-5 text-gray-400 mr-3" />
                    <span className="text-gray-700">{selectedBooking.contact_phone}</span>
                  </div>
                </div>
              </div>

              {/* Service Details */}
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-3">Service Details</h4>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <CalendarIcon className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-xs text-gray-500">Date</div>
                        <div className="font-medium">{formatDate(selectedBooking.booking_date)}</div>
                      </div>
                    </div>
                    {selectedBooking.start_time && (
                      <div className="flex items-center">
                        <ClockIcon className="w-5 h-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-xs text-gray-500">Time</div>
                          <div className="font-medium">{formatTime(selectedBooking.start_time)}</div>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center">
                      <UserIcon className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-xs text-gray-500">Guests</div>
                        <div className="font-medium">{selectedBooking.number_of_people} {selectedBooking.number_of_people === 1 ? 'person' : 'people'}</div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <CurrencyDollarIcon className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <div className="text-xs text-gray-500">Estimated Price</div>
                        <div className="font-medium">${selectedBooking.estimated_price || 0}</div>
                      </div>
                    </div>
                  </div>
                  {selectedBooking.location && (
                    <div className="flex items-start pt-3 border-t border-gray-200">
                      <MapPinIcon className="w-5 h-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <div className="text-xs text-gray-500">Location</div>
                        <div className="text-gray-700">{selectedBooking.location}</div>
                      </div>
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

              {/* Response Section (for approve/reject modes) */}
              {(modalMode === 'approve' || modalMode === 'reject') && (
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Your Response</h4>
                  <div className="space-y-4">
                    {modalMode === 'approve' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Final Price
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                          <input
                            type="number"
                            value={finalPrice}
                            onChange={(e) => setFinalPrice(e.target.value)}
                            placeholder={selectedBooking.estimated_price || '0.00'}
                            step="0.01"
                            min="0"
                            className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Leave empty to use estimated price: ${selectedBooking.estimated_price || 0}
                        </p>
                      </div>
                    )}
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message to Customer
                      </label>
                      <textarea
                        value={responseText}
                        onChange={(e) => setResponseText(e.target.value)}
                        placeholder={modalMode === 'approve' 
                          ? "Add any additional information for the customer..." 
                          : "Please provide a reason for rejection..."}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Provider Response (view mode) */}
              {modalMode === 'view' && selectedBooking.provider_response && selectedBooking.status !== 'pending' && (
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Your Response</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-gray-700">{selectedBooking.provider_response}</p>
                    {selectedBooking.response_date && (
                      <p className="text-xs text-gray-500 mt-2">
                        Responded on {formatDate(selectedBooking.response_date)}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
              {modalMode === 'view' ? (
                <button
                  onClick={closeModal}
                  className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  Close
                </button>
              ) : (
                <>
                  <button
                    onClick={closeModal}
                    className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  {modalMode === 'approve' ? (
                    <button
                      onClick={handleApproveBooking}
                      disabled={actionLoading}
                      className="px-6 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      {actionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="w-5 h-5 mr-2" />
                          Approve Booking
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={handleRejectBooking}
                      disabled={actionLoading}
                      className="px-6 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      {actionLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <XCircleIcon className="w-5 h-5 mr-2" />
                          Reject Booking
                        </>
                      )}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderOrdersTab;
