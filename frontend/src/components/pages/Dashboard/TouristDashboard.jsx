import React, { useState, useEffect } from 'react';
import { 
  FaUtensils, 
  FaCalendarAlt, 
  FaHotel, 
  FaHiking, 
  FaStar, 
  FaMapMarkerAlt, 
  FaClock,
  FaUsers,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationCircle,
  FaEye,
  FaDownload,
  FaFilter,
  FaSearch
} from 'react-icons/fa';

const TouristDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock user ID - in real app, this would come from authentication
  const touristId = 'mock-tourist-id';

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      // Mock data for demonstration
      const mockBookings = [
        {
          _id: '1',
          providerId: {
            _id: 'provider1',
            name: 'Bella Vista Restaurant',
            providerType: 'Food-Provider'
          },
          serviceId: {
            _id: 'service1',
            name: 'Romantic Dinner for Two',
            serviceType: 'Dining Experience',
            category: 'food packages'
          },
          bookingDate: new Date('2024-01-15'),
          serviceDate: new Date('2024-01-20'),
          serviceTime: '19:00',
          numberOfPeople: 2,
          totalAmount: 120,
          currency: 'USD',
          status: 'confirmed',
          paymentStatus: 'paid',
          specialRequests: 'Window table preferred'
        },
        {
          _id: '2',
          providerId: {
            _id: 'provider2',
            name: 'Elite Events & Catering',
            providerType: 'Event-Manager'
          },
          serviceId: {
            _id: 'service2',
            name: 'Wedding Reception Package',
            serviceType: 'Wedding Planning',
            category: 'Events'
          },
          bookingDate: new Date('2024-01-10'),
          serviceDate: new Date('2024-02-14'),
          serviceTime: '18:00',
          numberOfPeople: 100,
          totalAmount: 5000,
          currency: 'USD',
          status: 'pending',
          paymentStatus: 'pending',
          specialRequests: 'Outdoor ceremony setup'
        },
        {
          _id: '3',
          providerId: {
            _id: 'provider3',
            name: 'Grand Palace Hotel',
            providerType: 'Hotel-Manager'
          },
          serviceId: {
            _id: 'service3',
            name: 'Deluxe Suite Package',
            serviceType: 'Accommodation',
            category: 'Hotels'
          },
          bookingDate: new Date('2024-01-05'),
          serviceDate: new Date('2024-01-25'),
          serviceTime: '15:00',
          numberOfPeople: 2,
          totalAmount: 350,
          currency: 'USD',
          status: 'completed',
          paymentStatus: 'paid',
          specialRequests: 'Late checkout requested'
        },
        {
          _id: '4',
          providerId: {
            _id: 'provider4',
            name: 'Adventure Tours & Guide Services',
            providerType: 'Tour-Guide'
          },
          serviceId: {
            _id: 'service4',
            name: 'Mountain Adventure Tour',
            serviceType: 'Adventure Tour',
            category: 'tour'
          },
          bookingDate: new Date('2024-01-12'),
          serviceDate: new Date('2024-01-28'),
          serviceTime: '08:00',
          numberOfPeople: 4,
          totalAmount: 120,
          currency: 'USD',
          status: 'cancelled',
          paymentStatus: 'refunded',
          specialRequests: 'Beginner-friendly route'
        }
      ];
      
      setBookings(mockBookings);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setLoading(false);
    }
  };

  const getProviderIcon = (type) => {
    switch (type) {
      case 'Food-Provider':
        return <FaUtensils className="text-orange-500" />;
      case 'Event-Manager':
        return <FaCalendarAlt className="text-purple-500" />;
      case 'Hotel-Manager':
        return <FaHotel className="text-blue-500" />;
      case 'Tour-Guide':
        return <FaHiking className="text-green-500" />;
      default:
        return <FaUtensils className="text-gray-500" />;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <FaCheckCircle className="text-green-500" />;
      case 'pending':
        return <FaExclamationCircle className="text-yellow-500" />;
      case 'cancelled':
        return <FaTimesCircle className="text-red-500" />;
      case 'completed':
        return <FaCheckCircle className="text-blue-500" />;
      default:
        return <FaExclamationCircle className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const categories = [
    { value: 'all', label: 'All Categories', icon: FaSearch },
    { value: 'food packages', label: 'Food & Dining', icon: FaUtensils },
    { value: 'Events', label: 'Events & Parties', icon: FaCalendarAlt },
    { value: 'Hotels', label: 'Hotels & Stays', icon: FaHotel },
    { value: 'tour', label: 'Tours & Adventures', icon: FaHiking }
  ];

  const statuses = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  const filteredBookings = bookings.filter(booking => {
    const matchesCategory = selectedCategory === 'all' || 
                           booking.serviceId.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || 
                         booking.status === selectedStatus;
    const matchesSearch = booking.providerId.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.serviceId.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const bookingStats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-gray-600 mt-2">Manage your travel bookings and experiences</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Bookings</p>
                <p className="text-2xl font-bold text-gray-900">{bookingStats.total}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <FaSearch className="text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{bookingStats.pending}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <FaExclamationCircle className="text-yellow-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Confirmed</p>
                <p className="text-2xl font-bold text-green-600">{bookingStats.confirmed}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <FaCheckCircle className="text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-blue-600">{bookingStats.completed}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <FaCheckCircle className="text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cancelled</p>
                <p className="text-2xl font-bold text-red-600">{bookingStats.cancelled}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <FaTimesCircle className="text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="lg:w-64">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="lg:w-48">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {statuses.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        <div className="space-y-6">
          {filteredBookings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-xl">No bookings found matching your criteria.</p>
            </div>
          ) : (
            filteredBookings.map((booking) => (
              <BookingCard key={booking._id} booking={booking} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Booking Card Component
const BookingCard = ({ booking }) => {
  const getProviderIcon = (type) => {
    switch (type) {
      case 'Food-Provider':
        return <FaUtensils className="text-orange-500" />;
      case 'Event-Manager':
        return <FaCalendarAlt className="text-purple-500" />;
      case 'Hotel-Manager':
        return <FaHotel className="text-blue-500" />;
      case 'Tour-Guide':
        return <FaHiking className="text-green-500" />;
      default:
        return <FaUtensils className="text-gray-500" />;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <FaCheckCircle className="text-green-500" />;
      case 'pending':
        return <FaExclamationCircle className="text-yellow-500" />;
      case 'cancelled':
        return <FaTimesCircle className="text-red-500" />;
      case 'completed':
        return <FaCheckCircle className="text-blue-500" />;
      default:
        return <FaExclamationCircle className="text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatPrice = (price, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Provider Info */}
          <div className="flex items-start gap-4 flex-1">
            <div className="p-3 bg-gray-100 rounded-xl">
              {getProviderIcon(booking.providerId.providerType)}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {booking.serviceId.name}
              </h3>
              <p className="text-gray-600 mb-2">{booking.providerId.name}</p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <FaClock />
                  <span>{formatDate(booking.serviceDate)} at {booking.serviceTime}</span>
                </div>
                <div className="flex items-center gap-1">
                  <FaUsers />
                  <span>{booking.numberOfPeople} people</span>
                </div>
              </div>
            </div>
          </div>

          {/* Status and Actions */}
          <div className="flex flex-col lg:items-end gap-4">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
              {getStatusIcon(booking.status)}
            </div>
            
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(booking.totalAmount, booking.currency)}
              </p>
              <p className="text-sm text-gray-500">
                Booked on {formatDate(booking.bookingDate)}
              </p>
            </div>

            <div className="flex gap-2">
              <button className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2">
                <FaEye />
                View Details
              </button>
              {booking.status === 'confirmed' && (
                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2">
                  <FaDownload />
                  Download
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Special Requests */}
        {booking.specialRequests && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Special Requests:</span> {booking.specialRequests}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TouristDashboard;