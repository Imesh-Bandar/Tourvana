import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import {
  MagnifyingGlassIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CalendarIcon,
  UserIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';

const UnifiedBookingPage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || 'all');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0
  });

  // Determine user role and booking types
  const getUserRole = () => {
    if (!user) return null;
    return user.primary_role || user.role;
  };

  const getBookingTypes = () => {
    const role = getUserRole();
    switch (role) {
      case 'tourist':
        return ['tour', 'event', 'food', 'hotel'];
      case 'tour_guide':
        return ['tour'];
      case 'event_manager':
        return ['event'];
      case 'food_provider':
        return ['food'];
      case 'hotel_manager':
        return ['hotel'];
      default:
        return [];
    }
  };

  const getBookingAPI = (type) => {
    const role = getUserRole();
    const isProvider = ['tour_guide', 'event_manager', 'food_provider', 'hotel_manager'].includes(role);
    
    switch (type) {
      case 'tour':
        return isProvider ? api.tourGuideBooking.getGuideBookings : api.tourGuideBooking.getTouristBookings;
      case 'event':
        return isProvider ? api.eventBooking.getManagerBookings : api.eventBooking.getTouristBookings;
      case 'food':
        return isProvider ? api.foodBooking.getProviderBookings : api.foodBooking.getTouristBookings;
      case 'hotel':
        return isProvider ? api.hotelBooking.getManagerBookings : api.hotelBooking.getTouristBookings;
      default:
        return null;
    }
  };

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user, selectedStatus, selectedType, currentPage]);

  const fetchBookings = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const role = getUserRole();
      const bookingTypes = getBookingTypes();
      
      let allBookings = [];
      
      if (selectedType === 'all') {
        // Fetch from all booking types
        const promises = bookingTypes.map(async (type) => {
          const apiMethod = getBookingAPI(type);
          if (apiMethod) {
            try {
              const params = {
                status: selectedStatus !== 'all' ? selectedStatus : undefined,
                page: currentPage,
                limit: 10
              };
              const response = await apiMethod(params);
              if (response.success) {
                return response.data.bookings.map(booking => ({
                  ...booking,
                  booking_type: type
                }));
              }
            } catch (error) {
              console.error(`Error fetching ${type} bookings:`, error);
            }
          }
          return [];
        });
        
        const results = await Promise.all(promises);
        allBookings = results.flat();
      } else {
        // Fetch from specific booking type
        const apiMethod = getBookingAPI(selectedType);
        if (apiMethod) {
          const params = {
            status: selectedStatus !== 'all' ? selectedStatus : undefined,
            page: currentPage,
            limit: 10
          };
          const response = await apiMethod(params);
          if (response.success) {
            allBookings = response.data.bookings.map(booking => ({
              ...booking,
              booking_type: selectedType
            }));
            setTotalPages(response.data.pagination?.totalPages || 1);
          }
        }
      }
      
      // Sort by creation date (newest first)
      allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setBookings(allBookings);
      calculateStats(allBookings);
      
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
      confirmed: bookingsList.filter(b => ['confirmed', 'checked_in'].includes(b.status)).length,
      completed: bookingsList.filter(b => ['completed', 'delivered', 'checked_out'].includes(b.status)).length,
      cancelled: bookingsList.filter(b => ['cancelled', 'rejected'].includes(b.status)).length
    };
    setStats(stats);
  };

  const filteredBookings = bookings.filter(booking => {
    const searchLower = searchTerm.toLowerCase();
    return (
      booking.booking_number?.toLowerCase().includes(searchLower) ||
      booking.contact_name?.toLowerCase().includes(searchLower) ||
      booking.tourist_id?.name?.toLowerCase().includes(searchLower) ||
      booking.destination?.toLowerCase().includes(searchLower) ||
      booking.event_id?.title?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
      case 'checked_in':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'in_progress':
      case 'preparing':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'completed':
      case 'delivered':
      case 'checked_out':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'cancelled':
      case 'rejected':
        return `${baseClass} bg-red-100 text-red-800`;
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

  const getBookingTitle = (booking) => {
    switch (booking.booking_type) {
      case 'tour':
        return booking.destination || 'Tour Booking';
      case 'event':
        return booking.event_id?.title || 'Event Booking';
      case 'food':
        return `Food Order (${booking.items?.length || 0} items)`;
      case 'hotel':
        return `Hotel Booking (${booking.number_of_nights || 0} nights)`;
      default:
        return 'Booking';
    }
  };

  const getBookingSubtitle = (booking) => {
    switch (booking.booking_type) {
      case 'tour':
        return `${booking.number_of_people || 1} people • ${formatDate(booking.start_date)}`;
      case 'event':
        return `${booking.number_of_tickets || 1} tickets • ${formatDate(booking.event_id?.event_date)}`;
      case 'food':
        return `${booking.service_type || 'delivery'} • ${formatDate(booking.booking_date)}`;
      case 'hotel':
        return `${booking.number_of_guests || 1} guests • ${formatDate(booking.check_in_date)}`;
      default:
        return formatDate(booking.createdAt);
    }
  };

  const viewBookingDetails = (booking) => {
    const role = getUserRole();
    const bookingType = booking.booking_type;
    
    // Navigate to appropriate booking details page
    switch (bookingType) {
      case 'tour':
        navigate(`/bookings/tour/${booking._id}`);
        break;
      case 'event':
        navigate(`/bookings/event/${booking._id}`);
        break;
      case 'food':
        navigate(`/bookings/food/${booking._id}`);
        break;
      case 'hotel':
        navigate(`/bookings/hotel/${booking._id}`);
        break;
      default:
        navigate(`/bookings/${booking._id}`);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to view bookings</h2>
          <button
            onClick={() => navigate('/auth/signin')}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const role = getUserRole();
  const bookingTypes = getBookingTypes();
  const isProvider = ['tour_guide', 'event_manager', 'food_provider', 'hotel_manager'].includes(role);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isProvider ? 'Manage Bookings' : 'My Bookings'}
        </h1>
        <p className="text-gray-600">
          {isProvider 
            ? 'View and manage customer bookings for your services'
            : 'Track all your bookings and reservations'
          }
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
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
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Cancelled</p>
              <p className="text-3xl font-bold text-red-600">{stats.cancelled}</p>
            </div>
            <XCircleIcon className="w-12 h-12 text-red-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Type Filter */}
          {bookingTypes.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                  selectedType === 'all'
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Types
              </button>
              {bookingTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                    selectedType === type
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          )}

          {/* Status Filter */}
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

      {/* Bookings List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <div className="mb-4">
              <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-500">
              {searchTerm ? 'Try adjusting your search criteria' : 'No bookings match the selected filters'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredBookings.map((booking) => (
              <div key={booking._id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {getBookingTitle(booking)}
                      </h3>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full uppercase">
                        {booking.booking_type}
                      </span>
                      <span className={getStatusBadgeClass(booking.status)}>
                        {booking.status}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 mb-2">{getBookingSubtitle(booking)}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <UserIcon className="w-4 h-4" />
                        {booking.booking_number}
                      </span>
                      <span className="flex items-center gap-1">
                        <CurrencyDollarIcon className="w-4 h-4" />
                        ${booking.total_amount?.toFixed(2) || '0.00'}
                      </span>
                      <span>{formatDate(booking.createdAt)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => viewBookingDetails(booking)}
                      className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
                    >
                      <EyeIcon className="w-4 h-4" />
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 bg-orange-500 text-white rounded-lg">
              {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UnifiedBookingPage;