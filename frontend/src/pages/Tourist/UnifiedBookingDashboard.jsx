// ============================================================================
// IMPORTS
// ============================================================================
import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import BookingCalendar from '../../components/Calendar/BookingCalendar';
import {
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  TicketIcon,
  ShoppingBagIcon,
  BuildingOfficeIcon,
  TruckIcon,
  StarIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const UnifiedBookingDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const [bookings, setBookings] = useState({
    tours: [],
    events: [],
    food: [],
    hotels: []
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    fetchAllBookings();
  }, [selectedStatus]);

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};

      // Fetch all booking types in parallel using the correct API methods
      const [toursRes, eventsRes, foodRes, hotelsRes] = await Promise.all([
        api.tourGuideBooking.getTouristBookings(params).catch(() => ({ success: false, data: { bookings: [] } })),
        api.eventBooking.getTouristBookings(params).catch(() => ({ success: false, data: { bookings: [] } })),
        api.foodBooking.getTouristBookings(params).catch(() => ({ success: false, data: { bookings: [] } })),
        api.hotelBooking.getTouristBookings(params).catch(() => ({ success: false, data: { bookings: [] } }))
      ]);

      setBookings({
        tours: toursRes.success ? toursRes.data.bookings : [],
        events: eventsRes.success ? eventsRes.data.bookings : [],
        food: foodRes.success ? foodRes.data.bookings : [],
        hotels: hotelsRes.success ? hotelsRes.data.bookings : []
      });
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAllBookings = () => {
    return [
      ...bookings.tours.map(b => ({ ...b, type: 'tour' })),
      ...bookings.events.map(b => ({ ...b, type: 'event' })),
      ...bookings.food.map(b => ({ ...b, type: 'food' })),
      ...bookings.hotels.map(b => ({ ...b, type: 'hotel' }))
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const getFilteredBookings = () => {
    let filtered = [];
    
    switch (activeTab) {
      case 'tours':
        filtered = bookings.tours.map(b => ({ ...b, type: 'tour' }));
        break;
      case 'events':
        filtered = bookings.events.map(b => ({ ...b, type: 'event' }));
        break;
      case 'food':
        filtered = bookings.food.map(b => ({ ...b, type: 'food' }));
        break;
      case 'hotels':
        filtered = bookings.hotels.map(b => ({ ...b, type: 'hotel' }));
        break;
      default:
        filtered = getAllBookings();
    }

    if (searchTerm) {
      filtered = filtered.filter(booking =>
        booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.destination?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.location?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  const getStatusBadge = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1';
    switch (status) {
      case 'pending':
        return <span className={`${baseClass} bg-yellow-100 text-yellow-800`}>
          <ClockIcon className="w-4 h-4" /> Pending
        </span>;
      case 'confirmed':
        return <span className={`${baseClass} bg-green-100 text-green-800`}>
          <CheckCircleIcon className="w-4 h-4" /> Confirmed
        </span>;
      case 'completed':
        return <span className={`${baseClass} bg-blue-100 text-blue-800`}>
          <CheckCircleIcon className="w-4 h-4" /> Completed
        </span>;
      case 'cancelled':
      case 'rejected':
        return <span className={`${baseClass} bg-red-100 text-red-800`}>
          <XCircleIcon className="w-4 h-4" /> {status === 'cancelled' ? 'Cancelled' : 'Rejected'}
        </span>;
      case 'in_progress':
        return <span className={`${baseClass} bg-purple-100 text-purple-800`}>
          <ClockIcon className="w-4 h-4" /> In Progress
        </span>;
      case 'checked_in':
        return <span className={`${baseClass} bg-indigo-100 text-indigo-800`}>
          <CheckCircleIcon className="w-4 h-4" /> Checked In
        </span>;
      default:
        return <span className={`${baseClass} bg-gray-100 text-gray-800`}>{status}</span>;
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'tour':
        return <MapPinIcon className="w-5 h-5 text-blue-600" />;
      case 'event':
        return <TicketIcon className="w-5 h-5 text-purple-600" />;
      case 'food':
        return <ShoppingBagIcon className="w-5 h-5 text-orange-600" />;
      case 'hotel':
        return <BuildingOfficeIcon className="w-5 h-5 text-green-600" />;
      default:
        return null;
    }
  };

  const getTypeBadge = (type) => {
    const badges = {
      tour: 'bg-blue-100 text-blue-800',
      event: 'bg-purple-100 text-purple-800',
      food: 'bg-orange-100 text-orange-800',
      hotel: 'bg-green-100 text-green-800'
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-semibold ${badges[type]}`}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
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

  const handleViewDetails = (booking) => {
    const routes = {
      tour: `/bookings/tour/${booking._id}`,
      event: `/bookings/event/${booking._id}`,
      food: `/bookings/food/${booking._id}`,
      hotel: `/bookings/hotel/${booking._id}`
    };
    navigate(routes[booking.type] || '/bookings');
  };

  const handleEditBooking = (booking) => {
    navigate(`/bookings/${booking.type}/${booking._id}`);
  };

  const handleCancelBooking = async (booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      let response;
      const cancelData = { cancellation_reason: 'Cancelled by customer' };
      
      switch (booking.type) {
        case 'tour':
          response = await api.tourGuideBooking.cancelBooking(booking._id, cancelData.cancellation_reason);
          break;
        case 'event':
          response = await api.eventBooking.cancelBooking(booking._id, cancelData);
          break;
        case 'food':
          response = await api.foodBooking.cancelBooking(booking._id, cancelData);
          break;
        case 'hotel':
          response = await api.hotelBooking.cancelBooking(booking._id, cancelData);
          break;
      }

      if (response.success) {
        alert('Booking cancelled successfully');
        fetchAllBookings();
      }
    } catch (error) {
      alert('Failed to cancel booking: ' + error.message);
    }
  };

  const canEditBooking = (booking) => {
    return ['pending', 'confirmed'].includes(booking.status);
  };

  const canCancelBooking = (booking) => {
    return ['pending', 'confirmed'].includes(booking.status);
  };

  const stats = {
    total: getAllBookings().length,
    tours: bookings.tours.length,
    events: bookings.events.length,
    food: bookings.food.length,
    hotels: bookings.hotels.length,
    pending: getAllBookings().filter(b => b.status === 'pending').length,
    confirmed: getAllBookings().filter(b => b.status === 'confirmed').length
  };

  const filteredBookings = getFilteredBookings();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-600">View and manage all your bookings in one place</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-600 mb-1">Total</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-600 mb-1">Tours</p>
          <p className="text-2xl font-bold text-blue-600">{stats.tours}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-600 mb-1">Events</p>
          <p className="text-2xl font-bold text-purple-600">{stats.events}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-600 mb-1">Food</p>
          <p className="text-2xl font-bold text-orange-600">{stats.food}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-600 mb-1">Hotels</p>
          <p className="text-2xl font-bold text-green-600">{stats.hotels}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
      </div>

      {/* Tabs - Now includes Calendar view */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px overflow-x-auto">
            {['all', 'tours', 'events', 'food', 'hotels', 'calendar'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
                  activeTab === tab
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab === 'calendar' && <CalendarIcon className="w-5 h-5" />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
            />
            <EyeIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>

          <div className="flex gap-2 overflow-x-auto">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                  selectedStatus === status
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Calendar View */}
      {activeTab === 'calendar' ? (
        <BookingCalendar 
          bookings={getAllBookings()} 
          userRole="tourist"
          onDateClick={(date, dayBookings) => {
            console.log('Selected date:', date, 'Bookings:', dayBookings);
          }}
        />
      ) : (
        /* Bookings List */
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center p-12">
            <p className="text-gray-500 text-lg mb-2">No bookings found</p>
            <p className="text-gray-400 text-sm">Start exploring and make your first booking!</p>
            <button
              onClick={() => navigate('/browse')}
              className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              Browse Services
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBookings.map((booking) => (
                  <tr key={`${booking.type}-${booking._id}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(booking.type)}
                        {getTypeBadge(booking.type)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {booking.booking_number || booking.order_number}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">
                          {booking.destination || booking.event_id?.title || booking.room_id?.room_type || 'Food Order'}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {booking.location || booking.service_type || ''}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(booking.start_date || booking.check_in_date || booking.booking_date || booking.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ${(booking.total_amount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(booking.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewDetails(booking)}
                          className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                          title="View Details"
                        >
                          <EyeIcon className="w-5 h-5" />
                        </button>
                        {canEditBooking(booking) && (
                          <button
                            onClick={() => handleEditBooking(booking)}
                            className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                            title="Edit Booking"
                          >
                            <PencilIcon className="w-5 h-5" />
                          </button>
                        )}
                        {canCancelBooking(booking) && (
                          <button
                            onClick={() => handleCancelBooking(booking)}
                            className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                            title="Cancel Booking"
                          >
                            <TrashIcon className="w-5 h-5" />
                          </button>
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
      )}
    </div>
  );
};

export default UnifiedBookingDashboard;
