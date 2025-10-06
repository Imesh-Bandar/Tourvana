// ========================================
// IMPORTS SECTION
// ========================================

import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

// Context and utilities
import { AuthContext } from '../../context/AuthContext';
import { getDashboardImage, getCategoryIcon } from '../../utils/imageUtils';

// API services
import {
  foodBookingAPI,
  eventBookingAPI,
  hotelBookingAPI,
  tourGuideBookingAPI
} from '../../services/api';

// UI Components
import BookingCalendar from '../../components/Calendar/BookingCalendar';

// Icons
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
  SparklesIcon
} from '@heroicons/react/24/outline';

/**
 * ========================================
 * TOURIST DASHBOARD COMPONENT
 * ========================================
 * 
 * Main dashboard for tourists to view and manage their bookings.
 * Features include:
 * - Unified booking management across all service types
 * - Calendar and list view modes
 * - Search and filtering capabilities
 * - Booking statistics and analytics
 * - Quick action buttons for service discovery
 * 
 * @returns {JSX.Element} Tourist dashboard component
 */
const TouristDashboard = () => {
  // ========================================
  // HOOKS AND CONTEXT
  // ========================================
  
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  // Authentication check
  if (!user || user.role !== 'tourist') {
    navigate('/login');
  }

  // ========================================
  // STATE DECLARATIONS
  // ========================================
  
  // Booking data and management
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // UI state management
  const [activeTab, setActiveTab] = useState('all');        // 'all', 'food', 'event', 'hotel', 'tour'
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');       // Universal search
  const [viewMode, setViewMode] = useState('list');         // 'list' or 'calendar'

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
    totalSpent: 0
  });

  // ========================================
  // EFFECTS AND LIFECYCLE
  // ========================================
  
  /**
   * Fetch all bookings on component mount
   */
  useEffect(() => {
    fetchAllBookings();
  }, []);

  // ========================================
  // API FUNCTIONS
  // ========================================
  
  /**
   * Fetch All Bookings
   * 
   * Retrieves bookings from all service types (food, events, hotels, tours)
   * and combines them into a unified list with proper categorization.
   * 
   * @returns {Promise<void>}
   */
  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      
      // Fetch bookings from all service types in parallel
      const [foodRes, eventRes, hotelRes, tourRes] = await Promise.all([
        foodBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
        eventBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
        hotelBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
        tourGuideBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } }))
      ]);

      // Combine and categorize bookings
      const combined = [
        ...(foodRes.success ? foodRes.data.bookings.map(b => ({ ...b, bookingType: 'food', icon: '🍔', label: 'Food Order' })) : []),
        ...(eventRes.success ? eventRes.data.bookings.map(b => ({ ...b, bookingType: 'event', icon: '🎉', label: 'Event Booking' })) : []),
        ...(hotelRes.success ? hotelRes.data.bookings.map(b => ({ ...b, bookingType: 'hotel', icon: '🏨', label: 'Hotel Booking' })) : []),
        ...(tourRes.success ? tourRes.data.bookings.map(b => ({ ...b, bookingType: 'tour', icon: '🗺️', label: 'Tour Booking' })) : [])
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setAllBookings(combined);
      calculateStats(combined);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Calculate Dashboard Statistics
   * 
   * Computes various statistics from the bookings list for display
   * in the dashboard stats cards.
   * 
   * @param {Array} bookingsList - Array of booking objects
   * @returns {void}
   */
  const calculateStats = (bookingsList) => {
    const activeStatuses = ['pending', 'confirmed', 'in_progress', 'checked_in'];
    const completedStatuses = ['completed', 'delivered', 'checked_out'];
    
    setStats({
      totalBookings: bookingsList.length,
      activeBookings: bookingsList.filter(b => activeStatuses.includes(b.status)).length,
      completedBookings: bookingsList.filter(b => completedStatuses.includes(b.status)).length,
      totalSpent: bookingsList.reduce((sum, b) => sum + (b.total_amount || 0), 0)
    });
  };

  // ========================================
  // BOOKING ACTION FUNCTIONS
  // ========================================
  
  /**
   * Handle Booking Cancellation
   * 
   * Cancels a booking and processes refund if applicable.
   * 
   * @param {Object} booking - Booking object to cancel
   * @returns {Promise<void>}
   */
  const handleCancelBooking = async (booking) => {
    const reason = prompt('Please enter cancellation reason:');
    if (!reason) return;

    try {
      let response;
      const data = { cancellation_reason: reason };

      // Route cancellation to appropriate API based on booking type
      switch (booking.bookingType) {
        case 'food':
          response = await foodBookingAPI.cancelBooking(booking._id, data);
          break;
        case 'event':
          response = await eventBookingAPI.cancelBooking(booking._id, data);
          break;
        case 'hotel':
          response = await hotelBookingAPI.cancelBooking(booking._id, data);
          break;
        case 'tour':
          response = await tourGuideBookingAPI.cancelBooking(booking._id, data);
          break;
        default:
          throw new Error('Invalid booking type');
      }

      if (response.success) {
        const refund = response.data.refund_amount || 0;
        toast.success(`Booking cancelled successfully! Refund amount: $${refund.toFixed(2)}`);
        fetchAllBookings(); // Refresh bookings list
      }
    } catch (error) {
      console.error('Cancel error:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  /**
   * Handle Add Review
   * 
   * Navigates to the review page for a completed booking.
   * 
   * @param {Object} booking - Booking object to review
   * @returns {void}
   */
  const handleAddReview = async (booking) => {
    navigate('/tourist/review', { state: { booking } });
  };

  /**
   * View Booking Details
   * 
   * Fetches detailed booking information and navigates to the details page.
   * 
   * @param {Object} booking - Booking object to view details for
   * @returns {Promise<void>}
   */
  const viewDetails = async (booking) => {
    try {
      let response;

      // Fetch detailed booking information based on type
      switch (booking.bookingType) {
        case 'food':
          response = await foodBookingAPI.getBookingDetails(booking._id);
          break;
        case 'event':
          response = await eventBookingAPI.getBookingDetails(booking._id);
          break;
        case 'hotel':
          response = await hotelBookingAPI.getBookingDetails(booking._id);
          break;
        case 'tour':
          response = await tourGuideBookingAPI.getBookingDetails(booking._id);
          break;
        default:
          throw new Error('Invalid booking type');
      }

      if (response.success) {
        // Navigate to dedicated details page with enhanced booking data
        const enhancedBooking = {
          ...response.data.booking,
          bookingType: booking.bookingType,
          icon: booking.icon,
          label: booking.label
        };
        navigate(`/tourist/booking/${booking._id}`, { state: { booking: enhancedBooking } });
      }
    } catch (error) {
      console.error('Error fetching details:', error);
      toast.error('Failed to load booking details');
    }
  };

  // ========================================
  // UI UTILITY FUNCTIONS
  // ========================================
  
  /**
   * Get Status Badge CSS Classes
   * 
   * Returns appropriate CSS classes for booking status badges
   * based on the booking status.
   * 
   * @param {string} status - Booking status
   * @returns {string} CSS classes for status badge
   */
  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    
    if (['pending'].includes(status)) return `${baseClass} bg-yellow-100 text-yellow-800`;
    if (['confirmed', 'preparing', 'ready'].includes(status)) return `${baseClass} bg-blue-100 text-blue-800`;
    if (['in_progress', 'checked_in', 'out_for_delivery'].includes(status)) return `${baseClass} bg-purple-100 text-purple-800`;
    if (['completed', 'delivered', 'checked_out'].includes(status)) return `${baseClass} bg-green-100 text-green-800`;
    if (['cancelled', 'rejected'].includes(status)) return `${baseClass} bg-red-100 text-red-800`;
    
    return `${baseClass} bg-gray-100 text-gray-800`;
  };

  /**
   * Format Date String
   * 
   * Formats a date string into a readable format.
   * 
   * @param {string} dateString - Date string to format
   * @returns {string} Formatted date string
   */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // ========================================
  // DATA FILTERING AND VALIDATION
  // ========================================
  
  /**
   * Filter Bookings
   * 
   * Filters bookings based on active tab, status, and search query.
   * 
   * @type {Array} Filtered bookings array
   */
  const filteredBookings = allBookings.filter(booking => {
    // Filter by active tab (all, food, event, hotel, tour)
    if (activeTab !== 'all' && booking.bookingType !== activeTab) return false;
    
    // Filter by status (all, pending, confirmed, etc.)
    if (selectedStatus !== 'all' && booking.status !== selectedStatus) return false;
    
    // Filter by search query (searches across multiple fields)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const searchableFields = [
        booking.booking_number,
        booking.order_number,
        booking.destination,
        booking.contact_name,
        booking.service_type
      ].filter(Boolean).join(' ').toLowerCase();
      
      if (!searchableFields.includes(query)) return false;
    }
    
    return true;
  });

  /**
   * Check if Booking Can Be Cancelled
   * 
   * Determines if a booking can be cancelled based on its status.
   * 
   * @param {Object} booking - Booking object to check
   * @returns {boolean} True if booking can be cancelled
   */
  const canCancel = (booking) => {
    return ['pending', 'confirmed'].includes(booking.status);
  };

  /**
   * Check if Booking Can Be Reviewed
   * 
   * Determines if a booking can be reviewed based on its status
   * and whether it already has a rating.
   * 
   * @param {Object} booking - Booking object to check
   * @returns {boolean} True if booking can be reviewed
   */
  const canReview = (booking) => {
    return ['completed', 'delivered', 'checked_out'].includes(booking.status) && !booking.rating;
  };

  // ========================================
  // LOADING STATE
  // ========================================
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // ========================================
  // MAIN RENDER
  // ========================================
  
  return (
    <div className="dashboard-container">
      {/* Hero Header */}
      <div className="relative mb-8 overflow-hidden rounded-2xl">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${getDashboardImage('tourist')})`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
        </div>
        
        <div className="relative p-8 md:p-12 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="mb-6 md:mb-0">
              <div className="inline-flex items-center px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                <SparklesIcon className="w-4 h-4 mr-2" />
                Welcome back, {user?.name || 'Traveler'}!
              </div>
              <h1 className="heading-primary text-white mb-2">My Bookings</h1>
              <p className="text-xl opacity-90">View and manage all your travel experiences</p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* View Mode Toggle */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-1 flex border border-white/20">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'list'
                      ? 'bg-white text-gray-900 shadow-md'
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  <ChartBarIcon className="w-5 h-5" />
                  List
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'calendar'
                      ? 'bg-white text-gray-900 shadow-md'
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  <CalendarIcon className="w-5 h-5" />
                  Calendar
                </button>
              </div>
              
              <button
                onClick={() => window.location.href = '/tourist/book-service'}
                className="btn-primary px-6 py-3 font-semibold flex items-center gap-2 shadow-lg"
              >
                <PlusIcon className="w-5 h-5" />
                Book New Service
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="stats-card group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-small text-gray-600 mb-2 font-medium">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900 mb-1">{stats.totalBookings}</p>
              <p className="text-xs text-green-600 font-medium">+12% this month</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <ChartBarIcon className="w-7 h-7 text-white" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">Total Bookings</p>
          <p className="text-4xl font-bold text-gray-900">{stats.totalBookings}</p>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs font-medium text-blue-600">All time bookings</span>
          </div>
        </div>

        <div className="stats-card group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-small text-gray-600 mb-2 font-medium">Active Bookings</p>
              <p className="text-3xl font-bold text-purple-600 mb-1">{stats.activeBookings}</p>
              <p className="text-xs text-purple-600 font-medium">In progress</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <ClockIcon className="w-7 h-7 text-white" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">Active Bookings</p>
          <p className="text-4xl font-bold text-purple-600">{stats.activeBookings}</p>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs font-medium text-purple-600">Currently active</span>
          </div>
        </div>

        <div className="stats-card group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-small text-gray-600 mb-2 font-medium">Completed</p>
              <p className="text-3xl font-bold text-green-600 mb-1">{stats.completedBookings}</p>
              <p className="text-xs text-green-600 font-medium">Successfully finished</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <CheckCircleIcon className="w-7 h-7 text-white" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">Completed</p>
          <p className="text-4xl font-bold text-green-600">{stats.completedBookings}</p>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs font-medium text-green-600">Successfully completed</span>
          </div>
        </div>

        <div className="stats-card group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-small text-gray-600 mb-2 font-medium">Total Spent</p>
              <p className="text-2xl font-bold text-orange-600 mb-1">${stats.totalSpent.toFixed(2)}</p>
              <p className="text-xs text-orange-600 font-medium">This year</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <CurrencyDollarIcon className="w-7 h-7 text-white" />
            </div>
          </div>
          <p className="text-sm font-medium text-white opacity-90 mb-2">Total Spent</p>
          <p className="text-4xl font-bold text-white">${stats.totalSpent.toFixed(2)}</p>
          <div className="mt-3 pt-3 border-t border-white border-opacity-20">
            <span className="text-xs font-medium text-white opacity-90">Lifetime spending</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-card mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="heading-tertiary text-gray-900">Quick Actions</h3>
          <div className="text-small text-gray-500">Start your next adventure</div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <button 
            onClick={() => window.location.href = '/food-packages'}
            className="group relative overflow-hidden rounded-xl p-6 bg-gradient-to-br from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center gap-4">
              <div className="text-3xl">{getCategoryIcon('food_provider')}</div>
              <div className="text-left">
                <div className="font-semibold text-lg mb-1">Food Packages</div>
                <div className="text-sm opacity-90">Browse meal deals & combos</div>
              </div>
            </div>
          </button>
          
          <button 
            onClick={() => window.location.href = '/browse/food'}
            className="group relative overflow-hidden rounded-xl p-6 bg-gradient-to-br from-green-500 to-teal-500 text-white hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center gap-4">
              <div className="text-3xl">🍔</div>
              <div className="text-left">
                <div className="font-semibold text-lg mb-1">Order Food</div>
                <div className="text-sm opacity-90">Individual items & restaurants</div>
              </div>
            </div>
          </button>
          
          <button 
            onClick={() => window.location.href = '/browse/hotels'}
            className="group relative overflow-hidden rounded-xl p-6 bg-gradient-to-br from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center gap-4">
              <div className="text-3xl">{getCategoryIcon('hotel_manager')}</div>
              <div className="text-left">
                <div className="font-semibold text-lg mb-1">Book Hotels</div>
                <div className="text-sm opacity-90">Find perfect accommodation</div>
              </div>
            </div>
          </button>
          
          <button 
            onClick={() => window.location.href = '/browse/events'}
            className="group relative overflow-hidden rounded-xl p-6 bg-gradient-to-br from-pink-500 to-rose-500 text-white hover:from-pink-600 hover:to-rose-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center gap-4">
              <div className="text-3xl">{getCategoryIcon('event_manager')}</div>
              <div className="text-left">
                <div className="font-semibold text-lg mb-1">Book Events</div>
                <div className="text-sm opacity-90">Special occasions & parties</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Booking Tabs */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex flex-wrap -mb-px">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'all'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              All Bookings ({allBookings.length})
            </button>
            <button
              onClick={() => setActiveTab('food')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'food'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🍔 Food Orders ({allBookings.filter(b => b.bookingType === 'food').length})
            </button>
            <button
              onClick={() => setActiveTab('tour')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'tour'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🗺️ Tour Bookings ({allBookings.filter(b => b.bookingType === 'tour').length})
            </button>
            <button
              onClick={() => setActiveTab('event')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'event'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🎉 Event Bookings ({allBookings.filter(b => b.bookingType === 'event').length})
            </button>
            <button
              onClick={() => setActiveTab('hotel')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'hotel'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🏨 Hotel Bookings ({allBookings.filter(b => b.bookingType === 'hotel').length})
            </button>
          </nav>
        </div>
      </div>

      {/* Search and Status Filter */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Universal Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Bookings</label>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by booking ID, destination, name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <BookingCalendar
          bookings={filteredBookings}
          onDateClick={(date, bookings) => {
            console.log('Selected date:', date, 'Bookings:', bookings);
          }}
          userRole="tourist"
        />
      )}

      {/* Bookings List */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
          ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <p className="text-gray-500 text-lg">No bookings found</p>
            <p className="text-gray-400 text-sm mt-2">Start exploring and book your first service!</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div key={booking._id} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl">{booking.icon}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{booking.label}</h3>
                      <p className="text-sm text-gray-600">
                        ID: {booking.booking_number || booking.order_number || booking._id.slice(-8)}
                      </p>
                    </div>
                    <span className={getStatusBadgeClass(booking.status)}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-gray-500">Date</p>
                      <p className="font-medium text-gray-900">
                        {formatDate(booking.booking_date || booking.start_date || booking.check_in_date || booking.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Amount</p>
                      <p className="font-semibold text-orange-600 text-lg">
                        ${booking.total_amount?.toFixed(2) || '0.00'}
                      </p>
                    </div>
                    {booking.bookingType === 'food' && booking.service_type && (
                      <div>
                        <p className="text-gray-500">Service Type</p>
                        <p className="font-medium text-gray-900 capitalize">{booking.service_type}</p>
                      </div>
                    )}
                    {booking.bookingType === 'event' && booking.number_of_tickets && (
                      <div>
                        <p className="text-gray-500">Tickets</p>
                        <p className="font-medium text-gray-900">{booking.number_of_tickets}</p>
                      </div>
                    )}
                    {booking.bookingType === 'hotel' && booking.number_of_nights && (
                      <div>
                        <p className="text-gray-500">Nights</p>
                        <p className="font-medium text-gray-900">{booking.number_of_nights}</p>
                      </div>
                    )}
                    {booking.bookingType === 'tour' && booking.destination && (
                      <div>
                        <p className="text-gray-500">Destination</p>
                        <p className="font-medium text-gray-900">{booking.destination}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => viewDetails(booking)}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                    >
                      <EyeIcon className="w-4 h-4" />
                      View Details
                    </button>

                    {canCancel(booking) && (
                      <button
                        onClick={() => handleCancelBooking(booking)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center gap-2"
                      >
                        <XCircleIcon className="w-4 h-4" />
                        Cancel
                      </button>
                    )}

                    {canReview(booking) && (
                      <button
                        onClick={() => handleAddReview(booking)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2"
                      >
                        <StarIcon className="w-4 h-4" />
                        Add Review
                      </button>
                    )}

                    {booking.rating && (
                      <div className="flex items-center gap-1 px-3 py-2 bg-yellow-50 rounded-lg">
                        <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-semibold text-yellow-700">{booking.rating}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
        </div>
      )}

      {/* All modals have been replaced by dedicated pages */}
    </div>
  );
};

export default TouristDashboard;