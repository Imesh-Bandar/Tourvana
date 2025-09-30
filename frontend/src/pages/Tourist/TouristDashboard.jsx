import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
 
import {
  foodBookingAPI,
  eventBookingAPI,
  hotelBookingAPI,
  tourGuideBookingAPI
} from '../../services/api';
import {
  MagnifyingGlassIcon,
  EyeIcon,
  XCircleIcon,
  StarIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';
import BookingCalendar from '../../components/Calendar/BookingCalendar';

const TouristDashboard = () => {
  const navigate = useNavigate();
 
  const { user } = useContext(AuthContext);
  if (!user || user.role !== 'tourist') {
    navigate('/login');
  }
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  /* Details modal has been replaced by dedicated page */
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, review: '' });
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'

  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
    totalSpent: 0
  });

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      
      const [foodRes, eventRes, hotelRes, tourRes] = await Promise.all([
        foodBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
        eventBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
        hotelBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } })),
        tourGuideBookingAPI.getTouristBookings().catch(() => ({ success: false, data: { bookings: [] } }))
      ]);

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

  const calculateStats = (bookingsList) => {
    setStats({
      totalBookings: bookingsList.length,
      activeBookings: bookingsList.filter(b => ['pending', 'confirmed', 'in_progress', 'checked_in'].includes(b.status)).length,
      completedBookings: bookingsList.filter(b => ['completed', 'checked_out', 'delivered'].includes(b.status)).length,
      totalSpent: bookingsList.reduce((sum, b) => sum + (b.total_amount || 0), 0)
    });
  };

  const handleCancelBooking = async (booking) => {
    const reason = prompt('Please enter cancellation reason:');
    if (!reason) return;

    try {
      let response;
      const data = { cancellation_reason: reason };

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
      }

      if (response.success) {
        const refund = response.data.refund_amount || 0;
        alert(`Booking cancelled successfully!\nRefund amount: $${refund.toFixed(2)}`);
        fetchAllBookings();
      }
    } catch (error) {
      console.error('Cancel error:', error);
      alert(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleAddReview = async (booking) => {
    setSelectedBooking(booking);
    setShowReviewModal(true);
  };

  const submitReview = async () => {
    if (!reviewData.review.trim()) {
      alert('Please enter a review');
      return;
    }

    try {
      let response;

      switch (selectedBooking.bookingType) {
        case 'food':
          response = await foodBookingAPI.addReview(selectedBooking._id, reviewData);
          break;
        case 'event':
          response = await eventBookingAPI.addReview(selectedBooking._id, reviewData);
          break;
        case 'hotel':
          response = await hotelBookingAPI.addReview(selectedBooking._id, reviewData);
          break;
        case 'tour':
          response = await tourGuideBookingAPI.addReview(selectedBooking._id, {
            ...reviewData,
            tour_guide_rating: reviewData.rating
          });
          break;
      }

      if (response.success) {
        alert('Review added successfully!');
        setShowReviewModal(false);
        setReviewData({ rating: 5, review: '' });
        fetchAllBookings();
      }
    } catch (error) {
      console.error('Review error:', error);
      alert('Failed to add review');
    }
  };

  const viewDetails = async (booking) => {
    try {
      let response;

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
      }

      if (response.success) {
        // Navigate to dedicated details page with booking data
        navigate(`/tourist/booking/${booking._id}`, { state: { booking: { ...response.data.booking, bookingType: booking.bookingType, icon: booking.icon, label: booking.label } } });
      }
    } catch (error) {
      console.error('Error fetching details:', error);
      alert('Failed to load booking details');
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    if (['pending'].includes(status)) return `${baseClass} bg-yellow-100 text-yellow-800`;
    if (['confirmed', 'preparing', 'ready'].includes(status)) return `${baseClass} bg-blue-100 text-blue-800`;
    if (['in_progress', 'checked_in', 'out_for_delivery'].includes(status)) return `${baseClass} bg-purple-100 text-purple-800`;
    if (['completed', 'delivered', 'checked_out'].includes(status)) return `${baseClass} bg-green-100 text-green-800`;
    if (['cancelled', 'rejected'].includes(status)) return `${baseClass} bg-red-100 text-red-800`;
    return `${baseClass} bg-gray-100 text-gray-800`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredBookings = allBookings.filter(booking => {
    if (selectedType !== 'all' && booking.bookingType !== selectedType) return false;
    if (selectedStatus !== 'all' && booking.status !== selectedStatus) return false;
    return true;
  });

  const canCancel = (booking) => {
    return ['pending', 'confirmed'].includes(booking.status);
  };

  const canReview = (booking) => {
    return ['completed', 'delivered', 'checked_out'].includes(booking.status) && !booking.rating;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50 p-8">
      {/* Header */}
      <div className="mb-10 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl">🎫</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-1">My Bookings</h1>
              <p className="text-lg text-gray-600">View and manage all your bookings & reservations</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="bg-white rounded-lg shadow-md p-1 flex">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2 ${
                  viewMode === 'list'
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                List
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2 ${
                  viewMode === 'calendar'
                    ? 'bg-orange-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <CalendarIcon className="w-5 h-5" />
                Calendar
              </button>
            </div>
            <button
              onClick={() => window.location.href = '/tourist/book-service'}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-semibold flex items-center gap-2 shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Book New Service
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10 animate-slide-up">
        <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-300 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">Total Bookings</p>
          <p className="text-4xl font-bold text-gray-900">{stats.totalBookings}</p>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs font-medium text-blue-600">All time bookings</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-300 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">Active Bookings</p>
          <p className="text-4xl font-bold text-purple-600">{stats.activeBookings}</p>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs font-medium text-purple-600">Currently active</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-300 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-md">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-sm font-medium text-gray-600 mb-2">Completed</p>
          <p className="text-4xl font-bold text-green-600">{stats.completedBookings}</p>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs font-medium text-green-600">Successfully completed</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-pink-500 rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow duration-300 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center shadow-md backdrop-blur-sm">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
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
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-gray-100">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">⚡</span>
          <h3 className="text-2xl font-bold text-gray-900">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <button 
            onClick={() => window.location.href = '/food-packages'}
            className="flex items-center gap-4 p-6 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">🍽️</span>
            </div>
            <div className="text-left">
              <div className="font-bold text-lg mb-1">Food Packages</div>
              <div className="text-sm opacity-90">Browse meal deals</div>
            </div>
          </button>
          
          <button 
            onClick={() => window.location.href = '/browse/food'}
            className="flex items-center gap-4 p-6 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl hover:from-green-600 hover:to-teal-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">🍔</span>
            </div>
            <div className="text-left">
              <div className="font-bold text-lg mb-1">Order Food</div>
              <div className="text-sm opacity-90">Individual items</div>
            </div>
          </button>
          
          <button 
            onClick={() => window.location.href = '/browse/hotels'}
            className="flex items-center gap-4 p-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">🏨</span>
            </div>
            <div className="text-left">
              <div className="font-bold text-lg mb-1">Book Hotels</div>
              <div className="text-sm opacity-90">Find accommodation</div>
            </div>
          </button>
          
          <button 
            onClick={() => window.location.href = '/browse/events'}
            className="flex items-center gap-4 p-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">🎉</span>
            </div>
            <div className="text-left">
              <div className="font-bold text-lg mb-1">Book Events</div>
              <div className="text-sm opacity-90">Special occasions</div>
            </div>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Booking Type</label>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  selectedType === 'all' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedType('food')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  selectedType === 'food' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                🍔 Food
              </button>
              <button
                onClick={() => setSelectedType('event')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  selectedType === 'event' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                🎉 Events
              </button>
              <button
                onClick={() => setSelectedType('hotel')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  selectedType === 'hotel' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                🏨 Hotels
              </button>
              <button
                onClick={() => setSelectedType('tour')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  selectedType === 'tour' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                🗺️ Tours
              </button>
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="flex gap-2 flex-wrap">
              {['all', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].map((status) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    selectedStatus === status ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                </button>
              ))}
            </div>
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

      {/* Details Modal removed; replaced by dedicated page */}

      {/* Review Modal */}
      {showReviewModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Add Review</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewData({...reviewData, rating: star})}
                      className="focus:outline-none"
                    >
                      <StarIcon
                        className={`w-8 h-8 ${
                          star <= reviewData.rating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Your Review</label>
                <textarea
                  value={reviewData.review}
                  onChange={(e) => setReviewData({...reviewData, review: e.target.value})}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                  rows="4"
                  placeholder="Share your experience..."
                  required
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewData({ rating: 5, review: '' });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={submitReview}
                  className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Submit Review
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