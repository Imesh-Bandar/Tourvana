import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { providerBookingAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CalendarIcon,
  UserIcon,
  CurrencyDollarIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  DocumentTextIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

/**
 * Enhanced Provider Dashboard Component
 * 
 * Features:
 * - Comprehensive booking management
 * - Advanced filtering and search
 * - Bulk operations
 * - Real-time updates
 * - Export functionality
 * - Detailed booking views
 * - Status management workflow
 */
const EnhancedProviderDashboard = () => {
  const { user } = useContext(AuthContext);
  
  // State management
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    completed: 0
  });
  
  // Filter and search state
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all',
    searchTerm: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  
  // UI state
  const [selectedBookings, setSelectedBookings] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseData, setResponseData] = useState({
    action: '',
    provider_response: '',
    final_price: ''
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Load data on component mount and filter changes
  useEffect(() => {
    fetchBookings();
  }, [filters.status, currentPage]);

  useEffect(() => {
    applyFiltersAndSearch();
  }, [bookings, filters.searchTerm, filters.dateRange, filters.sortBy, filters.sortOrder]);

  // Fetch bookings from API
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {
        status: filters.status !== 'all' ? filters.status : undefined,
        page: currentPage,
        limit: itemsPerPage
      };
      
      const response = await providerBookingAPI.getProviderBookings(params);
      
      if (response.success) {
        setBookings(response.data || []);
        setTotalPages(response.pagination?.totalPages || 1);
        calculateStats(response.data || []);
      } else {
        throw new Error(response.message || 'Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const calculateStats = (bookingsList) => {
    const stats = {
      total: bookingsList.length,
      pending: bookingsList.filter(b => b.status === 'pending').length,
      approved: bookingsList.filter(b => b.status === 'approved').length,
      rejected: bookingsList.filter(b => b.status === 'rejected').length,
      cancelled: bookingsList.filter(b => b.status === 'cancelled').length,
      completed: bookingsList.filter(b => b.status === 'completed').length
    };
    setStats(stats);
  };

  // Apply filters and search
  const applyFiltersAndSearch = () => {
    let filtered = [...bookings];
    
    // Apply search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(booking => 
        booking.tourist_id?.name?.toLowerCase().includes(searchLower) ||
        booking.contact_name?.toLowerCase().includes(searchLower) ||
        booking.contact_email?.toLowerCase().includes(searchLower) ||
        booking.contact_phone?.includes(searchLower) ||
        booking.location?.toLowerCase().includes(searchLower) ||
        booking.booking_reference?.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      const startDate = new Date();
      
      switch (filters.dateRange) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(b => new Date(b.booking_date) >= startDate);
          break;
        case 'week':
          startDate.setDate(now.getDate() - 7);
          filtered = filtered.filter(b => new Date(b.booking_date) >= startDate);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          filtered = filtered.filter(b => new Date(b.booking_date) >= startDate);
          break;
        case 'upcoming':
          filtered = filtered.filter(b => new Date(b.booking_date) >= now);
          break;
      }
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[filters.sortBy];
      let bValue = b[filters.sortBy];
      
      // Handle nested properties
      if (filters.sortBy === 'tourist_name') {
        aValue = a.tourist_id?.name || a.contact_name;
        bValue = b.tourist_id?.name || b.contact_name;
      }
      
      // Handle dates
      if (filters.sortBy === 'booking_date' || filters.sortBy === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      // Handle numbers
      if (filters.sortBy === 'final_price' || filters.sortBy === 'estimated_price') {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }
      
      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    setFilteredBookings(filtered);
  };

  // Handle booking approval
  const handleApproveBooking = async (booking) => {
    setSelectedBooking(booking);
    setResponseData({
      action: 'approve',
      provider_response: 'Your booking has been approved! We look forward to serving you.',
      final_price: booking.estimated_price || ''
    });
    setShowResponseModal(true);
  };

  // Handle booking rejection
  const handleRejectBooking = async (booking) => {
    setSelectedBooking(booking);
    setResponseData({
      action: 'reject',
      provider_response: '',
      final_price: ''
    });
    setShowResponseModal(true);
  };

  // Submit response (approve/reject)
  const submitResponse = async () => {
    if (!selectedBooking) return;
    
    try {
      const data = {
        provider_response: responseData.provider_response
      };

      if (responseData.action === 'approve' && responseData.final_price) {
        data.final_price = parseFloat(responseData.final_price);
      }

      let response;
      if (responseData.action === 'approve') {
        response = await providerBookingAPI.approveBooking(selectedBooking._id, data);
      } else {
        response = await providerBookingAPI.rejectBooking(selectedBooking._id, data);
      }
      
      if (response.success) {
        toast.success(`Booking ${responseData.action}d successfully!`);
        setShowResponseModal(false);
        setSelectedBooking(null);
        setResponseData({ action: '', provider_response: '', final_price: '' });
        fetchBookings();
      } else {
        throw new Error(response.message || `Failed to ${responseData.action} booking`);
      }
    } catch (error) {
      console.error(`Error ${responseData.action}ing booking:`, error);
      toast.error(error.message || `Failed to ${responseData.action} booking`);
    }
  };

  // Handle bulk operations
  const handleBulkOperation = async (operation) => {
    if (selectedBookings.length === 0) {
      toast.error('Please select bookings to perform bulk operation');
      return;
    }

    const confirmMessage = `Are you sure you want to ${operation} ${selectedBookings.length} booking(s)?`;
    if (!window.confirm(confirmMessage)) return;

    try {
      const promises = selectedBookings.map(bookingId => {
        const booking = bookings.find(b => b._id === bookingId);
        if (!booking) return Promise.resolve();

        switch (operation) {
          case 'approve':
            return providerBookingAPI.approveBooking(bookingId, {
              provider_response: 'Bulk approved booking'
            });
          case 'reject':
            return providerBookingAPI.rejectBooking(bookingId, {
              provider_response: 'Bulk rejected booking'
            });
          default:
            return Promise.resolve();
        }
      });

      await Promise.all(promises);
      toast.success(`Successfully ${operation}d ${selectedBookings.length} booking(s)`);
      setSelectedBookings([]);
      fetchBookings();
    } catch (error) {
      console.error(`Error in bulk ${operation}:`, error);
      toast.error(`Failed to ${operation} some bookings`);
    }
  };

  // Toggle booking selection
  const toggleBookingSelection = (bookingId) => {
    setSelectedBookings(prev => 
      prev.includes(bookingId)
        ? prev.filter(id => id !== bookingId)
        : [...prev, bookingId]
    );
  };

  // Select all bookings
  const toggleSelectAll = () => {
    if (selectedBookings.length === filteredBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings(filteredBookings.map(b => b._id));
    }
  };

  // View booking details
  const viewBookingDetails = (booking) => {
    setSelectedBooking(booking);
    setShowBookingModal(true);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
      completed: 'bg-blue-100 text-blue-800 border-blue-200'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status] || styles.pending}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Get provider type label
  const getProviderTypeLabel = () => {
    switch (user?.primary_role) {
      case 'tour_guide':
        return 'Tour Bookings';
      case 'food_provider':
        return 'Food Orders';
      case 'event_manager':
        return 'Event Bookings';
      case 'hotel_manager':
        return 'Room Bookings';
      default:
        return 'Bookings';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Provider Dashboard</h1>
              <p className="text-gray-600">Manage your {getProviderTypeLabel().toLowerCase()}</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FunnelIcon className="w-4 h-4 mr-2" />
                Filters
              </button>
              <button
                onClick={() => {/* TODO: Implement export */}}
                className="flex items-center px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <ChartBarIcon className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <ClockIcon className="w-8 h-8 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircleIcon className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircleIcon className="w-8 h-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Cancelled</p>
                <p className="text-2xl font-bold text-gray-600">{stats.cancelled}</p>
              </div>
              <XCircleIcon className="w-8 h-8 text-gray-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-blue-600">{stats.completed}</p>
              </div>
              <CheckCircleIcon className="w-8 h-8 text-blue-500" />
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                <select
                  value={filters.dateRange}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="createdAt">Date Created</option>
                  <option value="booking_date">Booking Date</option>
                  <option value="tourist_name">Customer Name</option>
                  <option value="status">Status</option>
                  <option value="final_price">Price</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortOrder: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Search and Bulk Actions */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search bookings by customer name, email, phone, or location..."
                value={filters.searchTerm}
                onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Bulk Actions */}
            {selectedBookings.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">
                  {selectedBookings.length} selected
                </span>
                <button
                  onClick={() => handleBulkOperation('approve')}
                  className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600 transition-colors"
                >
                  Approve All
                </button>
                <button
                  onClick={() => handleBulkOperation('reject')}
                  className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
                >
                  Reject All
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-12">
              <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No bookings found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {filters.searchTerm || filters.status !== 'all' || filters.dateRange !== 'all'
                  ? 'Try adjusting your search criteria or filters'
                  : 'You don\'t have any bookings yet'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedBookings.length === filteredBookings.length && filteredBookings.length > 0}
                        onChange={toggleSelectAll}
                        className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Booking Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredBookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedBookings.includes(booking._id)}
                          onChange={() => toggleBookingSelection(booking._id)}
                          className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <UserIcon className="h-6 w-6 text-gray-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.tourist_id?.name || booking.contact_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.booking_reference}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center mb-1">
                            <CalendarIcon className="w-4 h-4 mr-2 text-gray-400" />
                            {formatDate(booking.booking_date)}
                          </div>
                          <div className="flex items-center mb-1">
                            <UserIcon className="w-4 h-4 mr-2 text-gray-400" />
                            {booking.number_of_people} {booking.number_of_people > 1 ? 'people' : 'person'}
                          </div>
                          {booking.location && (
                            <div className="flex items-center">
                              <MapPinIcon className="w-4 h-4 mr-2 text-gray-400" />
                              <span className="text-xs text-gray-500 truncate max-w-32">
                                {booking.location}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          <div className="flex items-center mb-1">
                            <EnvelopeIcon className="w-4 h-4 mr-2 text-gray-400" />
                            <span className="truncate max-w-32">{booking.contact_email}</span>
                          </div>
                          <div className="flex items-center">
                            <PhoneIcon className="w-4 h-4 mr-2 text-gray-400" />
                            {booking.contact_phone}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(booking.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {booking.final_price > 0 ? (
                            <span className="text-green-600">${booking.final_price.toFixed(2)}</span>
                          ) : booking.estimated_price > 0 ? (
                            <span className="text-gray-500">~${booking.estimated_price.toFixed(2)}</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => viewBookingDetails(booking)}
                            className="text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded transition-colors"
                            title="View Details"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          
                          {booking.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApproveBooking(booking)}
                                className="text-green-600 hover:text-green-800 p-1 hover:bg-green-50 rounded transition-colors"
                                title="Approve"
                              >
                                <CheckCircleIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleRejectBooking(booking)}
                                className="text-red-600 hover:text-red-800 p-1 hover:bg-red-50 rounded transition-colors"
                                title="Reject"
                              >
                                <XCircleIcon className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-gray-700">
              Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, stats.total)} of {stats.total} results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2 bg-orange-500 text-white rounded-lg">
                {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {showBookingModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Name</label>
                      <p className="text-gray-900">{selectedBooking.tourist_id?.name || selectedBooking.contact_name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <p className="text-gray-900">{selectedBooking.contact_email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone</label>
                      <p className="text-gray-900">{selectedBooking.contact_phone}</p>
                    </div>
                  </div>
                </div>

                {/* Booking Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Booking Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Booking Reference</label>
                      <p className="text-gray-900 font-mono">{selectedBooking.booking_reference}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Date & Time</label>
                      <p className="text-gray-900">{formatDate(selectedBooking.booking_date)}</p>
                      {selectedBooking.start_time && (
                        <p className="text-gray-600 text-sm">
                          {selectedBooking.start_time} - {selectedBooking.end_time}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Number of People</label>
                      <p className="text-gray-900">{selectedBooking.number_of_people}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedBooking.status)}</div>
                    </div>
                  </div>
                </div>

                {/* Location & Special Requests */}
                {(selectedBooking.location || selectedBooking.special_requests) && (
                  <div className="md:col-span-2 space-y-4">
                    {selectedBooking.location && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Location</label>
                        <p className="text-gray-900">{selectedBooking.location}</p>
                      </div>
                    )}
                    {selectedBooking.special_requests && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Special Requests</label>
                        <p className="text-gray-900">{selectedBooking.special_requests}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Service Details */}
                {selectedBooking.service_details && Object.keys(selectedBooking.service_details).length > 0 && (
                  <div className="md:col-span-2 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Service Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(selectedBooking.service_details).map(([key, value]) => {
                        if (!value) return null;
                        const displayValue = Array.isArray(value) ? value.join(', ') : value;
                        return (
                          <div key={key}>
                            <label className="text-sm font-medium text-gray-500 capitalize">
                              {key.replace(/_/g, ' ')}
                            </label>
                            <p className="text-gray-900">{displayValue}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Pricing */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900">Pricing</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedBooking.estimated_price > 0 && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Estimated Price</label>
                        <p className="text-gray-900">${selectedBooking.estimated_price.toFixed(2)}</p>
                      </div>
                    )}
                    {selectedBooking.final_price > 0 && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">Final Price</label>
                        <p className="text-green-600 font-semibold text-lg">${selectedBooking.final_price.toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Provider Response */}
                {selectedBooking.provider_response && (
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-sm font-medium text-gray-500">Your Response</label>
                    <div className={`p-4 rounded-lg ${
                      selectedBooking.status === 'approved' ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      <p className="text-gray-900">{selectedBooking.provider_response}</p>
                      {selectedBooking.response_date && (
                        <p className="text-xs text-gray-500 mt-2">
                          Responded on {formatDate(selectedBooking.response_date)}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                {selectedBooking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        setShowBookingModal(false);
                        handleApproveBooking(selectedBooking);
                      }}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Approve Booking
                    </button>
                    <button
                      onClick={() => {
                        setShowBookingModal(false);
                        handleRejectBooking(selectedBooking);
                      }}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Reject Booking
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response Message {responseData.action === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={responseData.provider_response}
                  onChange={(e) => setResponseData(prev => ({ ...prev, provider_response: e.target.value }))}
                  rows="4"
                  placeholder={responseData.action === 'approve' 
                    ? "Add a message for the customer (optional)..."
                    : "Please provide a reason for rejection..."
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required={responseData.action === 'reject'}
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
                disabled={responseData.action === 'reject' && !responseData.provider_response.trim()}
                className={`flex-1 px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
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

export default EnhancedProviderDashboard;