import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { hotelBookingAPI } from '../../services/api';
import api from '../../services/api';
import GalleryManager from '../../components/Provider/GalleryManager';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowRightOnRectangleIcon,
  ArrowLeftOnRectangleIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';

const HotelManagerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { hotelBookingAPI } from '../../services/api';
import api from '../../services/api';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowRightOnRectangleIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';

const HotelManagerDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [roomFormData, setRoomFormData] = useState({
    room_number: '',
    room_type: '',
    description: '',
    price_per_night: '',
    capacity: '',
    amenities: '',
    is_available: true,
    images: ''
  });
  const [packageFormData, setPackageFormData] = useState({
    package_name: '',
    description: '',
    price: '',
    duration_nights: '',
    inclusions: '',
    room_type: '',
    max_guests: '',
    is_active: true,
    image_url: ''
  });

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    checkedInGuests: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    } else if (activeTab === 'rooms') {
      fetchRooms();
    } else if (activeTab === 'packages') {
      fetchPackages();
    }
  }, [activeTab, selectedStatus]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await hotelBookingAPI.getManagerBookings(params);
      
      if (response.success) {
        setBookings(response.data.bookings);
        calculateStats(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.roomManagement.getMyRooms();
      if (response.success) {
        setRooms(response.data.rooms || response.data || []);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      // Note: Room packages endpoint may need to be implemented in the API
      const response = await api.get('/packages/all');
      if (response.success) {
        setPackages(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (bookingsList) => {
    const stats = {
      totalBookings: bookingsList.length,
      pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
      confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
      checkedInGuests: bookingsList.filter(b => b.status === 'checked_in').length,
      totalRevenue: bookingsList
        .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0)
    };
    setStats(stats);
  };

  const handleAcceptBooking = async (bookingId) => {
    if (!confirm('Accept this booking?')) return;

    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'confirmed',
        manager_response: 'Booking confirmed! We look forward to hosting you.'
      });

      if (response.success) {
        alert('Booking accepted successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Failed to accept booking');
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;

    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'rejected',
        manager_response: reason
      });

      if (response.success) {
        alert('Booking rejected');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Failed to reject booking');
    }
  };

  const handleCheckIn = async (bookingId) => {
    if (!confirm('Check in this guest?')) return;

    try {
      const response = await hotelBookingAPI.checkIn(bookingId);
      
      if (response.success) {
        alert('Guest checked in successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Failed to check in guest');
    }
  };

  const handleCheckOut = async (bookingId) => {
    const extraCharges = prompt('Enter extra charges (if any, or 0):');
    if (extraCharges === null) return;

    try {
      const response = await hotelBookingAPI.checkOut(bookingId, {
        extra_charges: parseFloat(extraCharges) || 0
      });
      
      if (response.success) {
        alert('Guest checked out successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking out:', error);
      alert('Failed to check out guest');
    }
  };

  const viewBookingDetails = async (bookingId) => {
    try {
      const response = await hotelBookingAPI.getBookingDetails(bookingId);
      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowBookingDetails(true);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      alert('Failed to load booking details');
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'checked_in':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'checked_out':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'cancelled':
      case 'rejected':
      case 'no_show':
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

  const filteredBookings = bookings.filter(booking =>
    booking.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.primary_guest?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRooms = rooms.filter(room =>
    room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.room_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPackages = packages.filter(pkg =>
    pkg.package_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.room_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Room CRUD handlers
  const handleEditRoom = (room) => {
    setSelectedRoom(room);
    setRoomFormData({
      room_number: room.room_number || '',
      room_type: room.room_type || '',
      description: room.description || '',
      price_per_night: room.price_per_night || '',
      capacity: room.capacity || '',
      amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : room.amenities || '',
      is_available: room.is_available !== undefined ? room.is_available : true,
      images: room.images || ''
    });
    setShowRoomForm(true);
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Are you sure you want to delete this room?')) return;

    try {
      const response = await api.delete(`/rooms/${roomId}`);
      if (response.data.success) {
        alert('Room deleted successfully!');
        fetchRooms();
      }
    } catch (error) {
      console.error('Error deleting room:', error);
      alert('Failed to delete room');
    }
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const roomData = {
        ...roomFormData,
        price_per_night: parseFloat(roomFormData.price_per_night) || 0,
        capacity: parseInt(roomFormData.capacity) || 1,
        amenities: roomFormData.amenities.split(',').map(a => a.trim()).filter(a => a)
      };

      let response;
      if (selectedRoom) {
        response = await api.put(`/rooms/${selectedRoom._id}`, roomData);
      } else {
        response = await api.post('/rooms', roomData);
      }

      if (response.data.success) {
        alert(`Room ${selectedRoom ? 'updated' : 'created'} successfully!`);
        setShowRoomForm(false);
        fetchRooms();
      }
    } catch (error) {
      console.error('Error saving room:', error);
      alert('Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  // Package CRUD handlers
  const handleEditPackage = (pkg) => {
    setSelectedPackage(pkg);
    setPackageFormData({
      package_name: pkg.package_name || '',
      description: pkg.description || '',
      price: pkg.price || '',
      duration_nights: pkg.duration_nights || '',
      inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions || '',
      room_type: pkg.room_type || '',
      max_guests: pkg.max_guests || '',
      is_active: pkg.is_active !== undefined ? pkg.is_active : true,
      image_url: pkg.image_url || ''
    });
    setShowPackageForm(true);
  };

  const handleDeletePackage = async (packageId) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      const response = await api.delete(`/packages/${packageId}`);
      if (response.data.success) {
        alert('Package deleted successfully!');
        fetchPackages();
      }
    } catch (error) {
      console.error('Error deleting package:', error);
      alert('Failed to delete package');
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const packageData = {
        ...packageFormData,
        price: parseFloat(packageFormData.price) || 0,
        duration_nights: parseInt(packageFormData.duration_nights) || 1,
        max_guests: parseInt(packageFormData.max_guests) || 1,
        inclusions: packageFormData.inclusions.split(',').map(i => i.trim()).filter(i => i)
      };

      let response;
      if (selectedPackage) {
        response = await api.put(`/packages/${selectedPackage._id}`, packageData);
      } else {
        response = await api.post('/packages', packageData);
      }

      if (response.data.success) {
        alert(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
        setShowPackageForm(false);
        fetchPackages();
      }
    } catch (error) {
      console.error('Error saving package:', error);
      alert('Failed to save package');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Hotel Manager Dashboard</h1>
        <p className="text-gray-600">Manage your hotel bookings, rooms, and packages</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingBookings}</p>
            </div>
            <ClockIcon className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">{stats.confirmedBookings}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Checked In</p>
              <p className="text-3xl font-bold text-purple-600">{stats.checkedInGuests}</p>
            </div>
            <ArrowRightOnRectangleIcon className="w-12 h-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Revenue</p>
              <p className="text-2xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'bookings'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'rooms'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Rooms Management
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'packages'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Packages
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'calendar'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Calendar
            </button>
            <button
              onClick={() => setActiveTab('gallery')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'gallery'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <PhotoIcon className="w-4 h-4 inline mr-2" />
              Gallery
            </button>
          </nav>
        </div>
      </div>

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto">
                {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                      selectedStatus === status
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guests</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                          No bookings found
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {booking.booking_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.primary_guest?.name || booking.tourist_id?.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.primary_guest?.email || booking.tourist_id?.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_in_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_out_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.number_of_guests}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${booking.total_amount?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadgeClass(booking.status)}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => viewBookingDetails(booking._id)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="View Details"
                              >
                                <EyeIcon className="w-5 h-5" />
                              </button>
                              {booking.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleAcceptBooking(booking._id)}
                                    className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                                    title="Accept"
                                  >
                                    <CheckCircleIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleRejectBooking(booking._id)}
                                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                    title="Reject"
                                  >
                                    <XCircleIcon className="w-5 h-5" />
                                  </button>
                                </>
                              )}
                              {booking.status === 'confirmed' && (
                                <button
                                  onClick={() => handleCheckIn(booking._id)}
                                  className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600"
                                  title="Check In"
                                >
                                  Check In
                                </button>
                              )}
                              {booking.status === 'checked_in' && (
                                <button
                                  onClick={() => handleCheckOut(booking._id)}
                                  className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
                                  title="Check Out"
                                >
                                  Check Out
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rooms Management Tab */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Manage Rooms</h2>
            <button 
              onClick={() => {
                setSelectedRoom(null);
                setRoomFormData({
                  room_number: '',
                  room_type: '',
                  description: '',
                  price_per_night: '',
                  capacity: '',
                  amenities: '',
                  is_available: true,
                  images: ''
                });
                setShowRoomForm(true);
              }}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Room
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search rooms by number, type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Rooms Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price/Night</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amenities</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredRooms.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                          No rooms found. Add your first room!
                        </td>
                      </tr>
                    ) : (
                      filteredRooms.map((room) => (
                        <tr key={room._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {room.room_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                              {room.room_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {room.capacity} guests
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${room.price_per_night}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              room.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {room.is_available ? 'Available' : 'Occupied'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                            <div className="truncate">
                              {Array.isArray(room.amenities) ? room.amenities.join(', ') : room.amenities}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEditRoom(room)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="Edit Room"
                              >
                                <PencilIcon className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteRoom(room._id)}
                                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                title="Delete Room"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Packages Tab */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Manage Packages</h2>
            <button 
              onClick={() => {
                setSelectedPackage(null);
                setPackageFormData({
                  package_name: '',
                  description: '',
                  price: '',
                  duration_nights: '',
                  inclusions: '',
                  room_type: '',
                  max_guests: '',
                  is_active: true,
                  image_url: ''
                });
                setShowPackageForm(true);
              }}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Package
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search packages by name, room type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Packages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-3 flex justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="col-span-3 text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-600 mb-4">No packages found. Create your first package!</p>
                <button 
                  onClick={() => {
                    setSelectedPackage(null);
                    setPackageFormData({
                      package_name: '',
                      description: '',
                      price: '',
                      duration_nights: '',
                      inclusions: '',
                      room_type: '',
                      max_guests: '',
                      is_active: true,
                      image_url: ''
                    });
                    setShowPackageForm(true);
                  }}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Create Package
                </button>
              </div>
            ) : (
              filteredPackages.map((pkg) => (
                <div key={pkg._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  {pkg.image_url && (
                    <img
                      src={pkg.image_url}
                      alt={pkg.package_name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">{pkg.package_name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {pkg.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.description}</p>

                    <div className="mb-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Room Type:</span>
                        <span className="font-medium capitalize">{pkg.room_type}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{pkg.duration_nights} nights</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Max Guests:</span>
                        <span className="font-medium">{pkg.max_guests} people</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-1">Inclusions:</p>
                      <div className="text-sm text-gray-600">
                        {Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions}
                      </div>
                    </div>

                    <p className="text-2xl font-bold text-orange-600 mb-4">
                      ${parseFloat(pkg.price || 0).toFixed(2)}
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditPackage(pkg)}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
                      >
                        <PencilIcon className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePackage(pkg._id)}
                        className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center gap-2"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Booking Calendar</h2>
          <p className="text-gray-500 text-center py-8">
            Calendar view of all bookings
            <br />
            <span className="text-sm">Visual representation of check-ins and check-outs</span>
          </p>
        </div>
      )}

      {/* Gallery Tab */}
      {activeTab === 'gallery' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <GalleryManager />
        </div>
      )}

      {/* Booking Details Modal */}
      {showBookingDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Booking Details</h2>
              <button
                onClick={() => setShowBookingDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Booking Number</label>
                  <p className="text-lg font-semibold">{selectedBooking.booking_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Confirmation Code</label>
                  <p className="text-lg font-semibold">{selectedBooking.confirmation_code}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Guest Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p>{selectedBooking.primary_guest?.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p>{selectedBooking.primary_guest?.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p>{selectedBooking.primary_guest?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Number of Guests</label>
                    <p>{selectedBooking.number_of_guests} ({selectedBooking.number_of_adults} adults, {selectedBooking.number_of_children} children)</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Stay Details</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-in</label>
                    <p>{formatDate(selectedBooking.check_in_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-out</label>
                    <p>{formatDate(selectedBooking.check_out_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nights</label>
                    <p>{selectedBooking.number_of_nights}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span>Room Charges</span>
                  <span className="font-semibold">${selectedBooking.room_charges?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Service Charges</span>
                  <span className="font-semibold">${selectedBooking.service_charges?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Tax</span>
                  <span className="font-semibold">${selectedBooking.tax?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-orange-600">${selectedBooking.total_amount?.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowBookingDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                {selectedBooking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleAcceptBooking(selectedBooking._id);
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => {
                        handleRejectBooking(selectedBooking._id);
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </>
                )}
                {selectedBooking.status === 'confirmed' && (
                  <button
                    onClick={() => {
                      handleCheckIn(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                  >
                    Check In
                  </button>
                )}
                {selectedBooking.status === 'checked_in' && (
                  <button
                    onClick={() => {
                      handleCheckOut(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Check Out
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Room Form Modal */}
      {showRoomForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedRoom ? 'Edit Room' : 'Add New Room'}
                </h2>
                <button
                  onClick={() => setShowRoomForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveRoom} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Room Number *
                    </label>
                    <input
                      type="text"
                      value={roomFormData.room_number}
                      onChange={(e) => setRoomFormData({ ...roomFormData, room_number: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., 101, A-205"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Room Type *
                    </label>
                    <select
                      value={roomFormData.room_type}
                      onChange={(e) => setRoomFormData({ ...roomFormData, room_type: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select room type</option>
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="twin">Twin</option>
                      <option value="suite">Suite</option>
                      <option value="deluxe">Deluxe</option>
                      <option value="presidential">Presidential Suite</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={roomFormData.description}
                    onChange={(e) => setRoomFormData({ ...roomFormData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="Describe the room features and layout..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price per Night *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={roomFormData.price_per_night}
                        onChange={(e) => setRoomFormData({ ...roomFormData, price_per_night: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Capacity (guests) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={roomFormData.capacity}
                      onChange={(e) => setRoomFormData({ ...roomFormData, capacity: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Maximum guests"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amenities (comma separated)
                  </label>
                  <input
                    type="text"
                    value={roomFormData.amenities}
                    onChange={(e) => setRoomFormData({ ...roomFormData, amenities: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., WiFi, TV, Air Conditioning, Mini Bar, Balcony"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Images (comma separated URLs)
                  </label>
                  <input
                    type="text"
                    value={roomFormData.images}
                    onChange={(e) => setRoomFormData({ ...roomFormData, images: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="room_is_available"
                    checked={roomFormData.is_available}
                    onChange={(e) => setRoomFormData({ ...roomFormData, is_available: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300"
                  />
                  <label htmlFor="room_is_available" className="text-sm font-medium text-gray-700">
                    Room is available for booking
                  </label>
                </div>

                <div className="flex gap-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setShowRoomForm(false)}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {selectedRoom ? 'Updating...' : 'Creating...'}
                      </div>
                    ) : (
                      selectedRoom ? 'Update Room' : 'Create Room'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Package Form Modal */}
      {showPackageForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedPackage ? 'Edit Package' : 'Add New Package'}
                </h2>
                <button
                  onClick={() => setShowPackageForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSavePackage} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    value={packageFormData.package_name}
                    onChange={(e) => setPackageFormData({ ...packageFormData, package_name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., Romantic Getaway, Business Package"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={packageFormData.description}
                    onChange={(e) => setPackageFormData({ ...packageFormData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="Describe what's included in this package..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={packageFormData.price}
                        onChange={(e) => setPackageFormData({ ...packageFormData, price: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (nights) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={packageFormData.duration_nights}
                      onChange={(e) => setPackageFormData({ ...packageFormData, duration_nights: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Number of nights"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Guests *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={packageFormData.max_guests}
                      onChange={(e) => setPackageFormData({ ...packageFormData, max_guests: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Maximum guests"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Type *
                  </label>
                  <select
                    value={packageFormData.room_type}
                    onChange={(e) => setPackageFormData({ ...packageFormData, room_type: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select room type</option>
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="twin">Twin</option>
                    <option value="suite">Suite</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="presidential">Presidential Suite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Inclusions (comma separated) *
                  </label>
                  <textarea
                    value={packageFormData.inclusions}
                    onChange={(e) => setPackageFormData({ ...packageFormData, inclusions: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="e.g., Breakfast, WiFi, Airport Transfer, Spa Access, Welcome Drink"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Package Image URL
                  </label>
                  <input
                    type="url"
                    value={packageFormData.image_url}
                    onChange={(e) => setPackageFormData({ ...packageFormData, image_url: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="https://example.com/package-image.jpg"
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="package_is_active"
                    checked={packageFormData.is_active}
                    onChange={(e) => setPackageFormData({ ...packageFormData, is_active: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300"
                  />
                  <label htmlFor="package_is_active" className="text-sm font-medium text-gray-700">
                    Package is active and available for booking
                  </label>
                </div>

                <div className="flex gap-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setShowPackageForm(false)}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {selectedPackage ? 'Updating...' : 'Creating...'}
                      </div>
                    ) : (
                      selectedPackage ? 'Update Package' : 'Create Package'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelManagerDashboard;
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [roomFormData, setRoomFormData] = useState({
    room_number: '',
    room_type: '',
    description: '',
    price_per_night: '',
    capacity: '',
    amenities: '',
    is_available: true,
    images: ''
  });
  const [packageFormData, setPackageFormData] = useState({
    package_name: '',
    description: '',
    price: '',
    duration_nights: '',
    inclusions: '',
    room_type: '',
    max_guests: '',
    is_active: true,
    image_url: ''
  });

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    checkedInGuests: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    } else if (activeTab === 'rooms') {
      fetchRooms();
    } else if (activeTab === 'packages') {
      fetchPackages();
    }
  }, [activeTab, selectedStatus]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await hotelBookingAPI.getManagerBookings(params);
      
      if (response.success) {
        setBookings(response.data.bookings);
        calculateStats(response.data.bookings);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.get('/rooms/all');
      if (response.success) {
        setRooms(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const response = await api.get('/packages/all');
      if (response.success) {
        setPackages(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (bookingsList) => {
    const stats = {
      totalBookings: bookingsList.length,
      pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
      confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
      checkedInGuests: bookingsList.filter(b => b.status === 'checked_in').length,
      totalRevenue: bookingsList
        .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0)
    };
    setStats(stats);
  };

  const handleAcceptBooking = async (bookingId) => {
    if (!confirm('Accept this booking?')) return;

    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'confirmed',
        manager_response: 'Booking confirmed! We look forward to hosting you.'
      });

      if (response.success) {
        alert('Booking accepted successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Failed to accept booking');
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;

    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'rejected',
        manager_response: reason
      });

      if (response.success) {
        alert('Booking rejected');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Failed to reject booking');
    }
  };

  const handleCheckIn = async (bookingId) => {
    if (!confirm('Check in this guest?')) return;

    try {
      const response = await hotelBookingAPI.checkIn(bookingId);
      
      if (response.success) {
        alert('Guest checked in successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Failed to check in guest');
    }
  };

  const handleCheckOut = async (bookingId) => {
    const extraCharges = prompt('Enter extra charges (if any, or 0):');
    if (extraCharges === null) return;

    try {
      const response = await hotelBookingAPI.checkOut(bookingId, {
        extra_charges: parseFloat(extraCharges) || 0
      });
      
      if (response.success) {
        alert('Guest checked out successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking out:', error);
      alert('Failed to check out guest');
    }
  };

  const viewBookingDetails = async (bookingId) => {
    try {
      const response = await hotelBookingAPI.getBookingDetails(bookingId);
      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowBookingDetails(true);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      alert('Failed to load booking details');
    }
  };

  const getStatusBadgeClass = (status) => {
    const baseClass = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'pending':
        return `${baseClass} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClass} bg-green-100 text-green-800`;
      case 'checked_in':
        return `${baseClass} bg-purple-100 text-purple-800`;
      case 'checked_out':
        return `${baseClass} bg-blue-100 text-blue-800`;
      case 'cancelled':
      case 'rejected':
      case 'no_show':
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

  const filteredBookings = bookings.filter(booking =>
    booking.tourist_id?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.booking_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    booking.primary_guest?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRooms = rooms.filter(room =>
    room.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.room_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPackages = packages.filter(pkg =>
    pkg.package_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.room_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Room CRUD handlers
  const handleEditRoom = (room) => {
    setSelectedRoom(room);
    setRoomFormData({
      room_number: room.room_number || '',
      room_type: room.room_type || '',
      description: room.description || '',
      price_per_night: room.price_per_night || '',
      capacity: room.capacity || '',
      amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : room.amenities || '',
      is_available: room.is_available !== undefined ? room.is_available : true,
      images: room.images || ''
    });
    setShowRoomForm(true);
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Are you sure you want to delete this room?')) return;

    try {
      const response = await api.delete(`/rooms/${roomId}`);
      if (response.data.success) {
        alert('Room deleted successfully!');
        fetchRooms();
      }
    } catch (error) {
      console.error('Error deleting room:', error);
      alert('Failed to delete room');
    }
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const roomData = {
        ...roomFormData,
        price_per_night: parseFloat(roomFormData.price_per_night) || 0,
        capacity: parseInt(roomFormData.capacity) || 1,
        amenities: roomFormData.amenities.split(',').map(a => a.trim()).filter(a => a)
      };

      let response;
      if (selectedRoom) {
        response = await api.put(`/rooms/${selectedRoom._id}`, roomData);
      } else {
        response = await api.post('/rooms', roomData);
      }

      if (response.data.success) {
        alert(`Room ${selectedRoom ? 'updated' : 'created'} successfully!`);
        setShowRoomForm(false);
        fetchRooms();
      }
    } catch (error) {
      console.error('Error saving room:', error);
      alert('Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  // Package CRUD handlers
  const handleEditPackage = (pkg) => {
    setSelectedPackage(pkg);
    setPackageFormData({
      package_name: pkg.package_name || '',
      description: pkg.description || '',
      price: pkg.price || '',
      duration_nights: pkg.duration_nights || '',
      inclusions: Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions || '',
      room_type: pkg.room_type || '',
      max_guests: pkg.max_guests || '',
      is_active: pkg.is_active !== undefined ? pkg.is_active : true,
      image_url: pkg.image_url || ''
    });
    setShowPackageForm(true);
  };

  const handleDeletePackage = async (packageId) => {
    if (!confirm('Are you sure you want to delete this package?')) return;

    try {
      const response = await api.delete(`/packages/${packageId}`);
      if (response.data.success) {
        alert('Package deleted successfully!');
        fetchPackages();
      }
    } catch (error) {
      console.error('Error deleting package:', error);
      alert('Failed to delete package');
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      
      const packageData = {
        ...packageFormData,
        price: parseFloat(packageFormData.price) || 0,
        duration_nights: parseInt(packageFormData.duration_nights) || 1,
        max_guests: parseInt(packageFormData.max_guests) || 1,
        inclusions: packageFormData.inclusions.split(',').map(i => i.trim()).filter(i => i)
      };

      let response;
      if (selectedPackage) {
        response = await api.put(`/packages/${selectedPackage._id}`, packageData);
      } else {
        response = await api.post('/packages', packageData);
      }

      if (response.data.success) {
        alert(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
        setShowPackageForm(false);
        fetchPackages();
      }
    } catch (error) {
      console.error('Error saving package:', error);
      alert('Failed to save package');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Hotel Manager Dashboard</h1>
        <p className="text-gray-600">Manage your hotel bookings, rooms, and packages</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingBookings}</p>
            </div>
            <ClockIcon className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">{stats.confirmedBookings}</p>
            </div>
            <CheckCircleIcon className="w-12 h-12 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Checked In</p>
              <p className="text-3xl font-bold text-purple-600">{stats.checkedInGuests}</p>
            </div>
            <ArrowRightOnRectangleIcon className="w-12 h-12 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Revenue</p>
              <p className="text-2xl font-bold text-orange-600">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'bookings'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'rooms'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Rooms Management
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'packages'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Packages
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'calendar'
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Calendar
            </button>
          </nav>
        </div>
      </div>

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search bookings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto">
                {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setSelectedStatus(status)}
                    className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                      selectedStatus === status
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guest</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-in</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Check-out</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Guests</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                          No bookings found
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((booking) => (
                        <tr key={booking._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {booking.booking_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.primary_guest?.name || booking.tourist_id?.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.primary_guest?.email || booking.tourist_id?.email}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_in_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_out_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.number_of_guests}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${booking.total_amount?.toFixed(2) || '0.00'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadgeClass(booking.status)}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => viewBookingDetails(booking._id)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="View Details"
                              >
                                <EyeIcon className="w-5 h-5" />
                              </button>
                              {booking.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => handleAcceptBooking(booking._id)}
                                    className="text-green-600 hover:text-green-800 p-2 hover:bg-green-50 rounded-lg"
                                    title="Accept"
                                  >
                                    <CheckCircleIcon className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleRejectBooking(booking._id)}
                                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                    title="Reject"
                                  >
                                    <XCircleIcon className="w-5 h-5" />
                                  </button>
                                </>
                              )}
                              {booking.status === 'confirmed' && (
                                <button
                                  onClick={() => handleCheckIn(booking._id)}
                                  className="px-3 py-1 bg-purple-500 text-white text-xs rounded-lg hover:bg-purple-600"
                                  title="Check In"
                                >
                                  Check In
                                </button>
                              )}
                              {booking.status === 'checked_in' && (
                                <button
                                  onClick={() => handleCheckOut(booking._id)}
                                  className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
                                  title="Check Out"
                                >
                                  Check Out
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rooms Management Tab */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Manage Rooms</h2>
            <button 
              onClick={() => {
                setSelectedRoom(null);
                setRoomFormData({
                  room_number: '',
                  room_type: '',
                  description: '',
                  price_per_night: '',
                  capacity: '',
                  amenities: '',
                  is_available: true,
                  images: ''
                });
                setShowRoomForm(true);
              }}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Room
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search rooms by number, type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Rooms Table */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room Number</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price/Night</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amenities</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredRooms.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                          No rooms found. Add your first room!
                        </td>
                      </tr>
                    ) : (
                      filteredRooms.map((room) => (
                        <tr key={room._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {room.room_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                              {room.room_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {room.capacity} guests
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${room.price_per_night}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              room.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {room.is_available ? 'Available' : 'Occupied'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 max-w-xs">
                            <div className="truncate">
                              {Array.isArray(room.amenities) ? room.amenities.join(', ') : room.amenities}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEditRoom(room)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="Edit Room"
                              >
                                <PencilIcon className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleDeleteRoom(room._id)}
                                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                title="Delete Room"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Packages Tab */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Manage Packages</h2>
            <button 
              onClick={() => {
                setSelectedPackage(null);
                setPackageFormData({
                  package_name: '',
                  description: '',
                  price: '',
                  duration_nights: '',
                  inclusions: '',
                  room_type: '',
                  max_guests: '',
                  is_active: true,
                  image_url: ''
                });
                setShowPackageForm(true);
              }}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Package
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search packages by name, room type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Packages Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-3 flex justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="col-span-3 text-center py-12 bg-white rounded-lg shadow">
                <p className="text-gray-600 mb-4">No packages found. Create your first package!</p>
                <button 
                  onClick={() => {
                    setSelectedPackage(null);
                    setPackageFormData({
                      package_name: '',
                      description: '',
                      price: '',
                      duration_nights: '',
                      inclusions: '',
                      room_type: '',
                      max_guests: '',
                      is_active: true,
                      image_url: ''
                    });
                    setShowPackageForm(true);
                  }}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                >
                  Create Package
                </button>
              </div>
            ) : (
              filteredPackages.map((pkg) => (
                <div key={pkg._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  {pkg.image_url && (
                    <img
                      src={pkg.image_url}
                      alt={pkg.package_name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">{pkg.package_name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {pkg.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{pkg.description}</p>

                    <div className="mb-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Room Type:</span>
                        <span className="font-medium capitalize">{pkg.room_type}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{pkg.duration_nights} nights</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Max Guests:</span>
                        <span className="font-medium">{pkg.max_guests} people</span>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-xs text-gray-500 mb-1">Inclusions:</p>
                      <div className="text-sm text-gray-600">
                        {Array.isArray(pkg.inclusions) ? pkg.inclusions.join(', ') : pkg.inclusions}
                      </div>
                    </div>

                    <p className="text-2xl font-bold text-orange-600 mb-4">
                      ${parseFloat(pkg.price || 0).toFixed(2)}
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditPackage(pkg)}
                        className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2"
                      >
                        <PencilIcon className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePackage(pkg._id)}
                        className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center justify-center gap-2"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Calendar Tab */}
      {activeTab === 'calendar' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-6">Booking Calendar</h2>
          <p className="text-gray-500 text-center py-8">
            Calendar view of all bookings
            <br />
            <span className="text-sm">Visual representation of check-ins and check-outs</span>
          </p>
        </div>
      )}

      {/* Booking Details Modal */}
      {showBookingDetails && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Booking Details</h2>
              <button
                onClick={() => setShowBookingDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Booking Number</label>
                  <p className="text-lg font-semibold">{selectedBooking.booking_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Confirmation Code</label>
                  <p className="text-lg font-semibold">{selectedBooking.confirmation_code}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Guest Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p>{selectedBooking.primary_guest?.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p>{selectedBooking.primary_guest?.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p>{selectedBooking.primary_guest?.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Number of Guests</label>
                    <p>{selectedBooking.number_of_guests} ({selectedBooking.number_of_adults} adults, {selectedBooking.number_of_children} children)</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Stay Details</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-in</label>
                    <p>{formatDate(selectedBooking.check_in_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-out</label>
                    <p>{formatDate(selectedBooking.check_out_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nights</label>
                    <p>{selectedBooking.number_of_nights}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span>Room Charges</span>
                  <span className="font-semibold">${selectedBooking.room_charges?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Service Charges</span>
                  <span className="font-semibold">${selectedBooking.service_charges?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Tax</span>
                  <span className="font-semibold">${selectedBooking.tax?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-orange-600">${selectedBooking.total_amount?.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  onClick={() => setShowBookingDetails(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Close
                </button>
                {selectedBooking.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleAcceptBooking(selectedBooking._id);
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => {
                        handleRejectBooking(selectedBooking._id);
                        setShowBookingDetails(false);
                      }}
                      className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </>
                )}
                {selectedBooking.status === 'confirmed' && (
                  <button
                    onClick={() => {
                      handleCheckIn(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                  >
                    Check In
                  </button>
                )}
                {selectedBooking.status === 'checked_in' && (
                  <button
                    onClick={() => {
                      handleCheckOut(selectedBooking._id);
                      setShowBookingDetails(false);
                    }}
                    className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Check Out
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Room Form Modal */}
      {showRoomForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedRoom ? 'Edit Room' : 'Add New Room'}
                </h2>
                <button
                  onClick={() => setShowRoomForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveRoom} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Room Number *
                    </label>
                    <input
                      type="text"
                      value={roomFormData.room_number}
                      onChange={(e) => setRoomFormData({ ...roomFormData, room_number: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="e.g., 101, A-205"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Room Type *
                    </label>
                    <select
                      value={roomFormData.room_type}
                      onChange={(e) => setRoomFormData({ ...roomFormData, room_type: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select room type</option>
                      <option value="single">Single</option>
                      <option value="double">Double</option>
                      <option value="twin">Twin</option>
                      <option value="suite">Suite</option>
                      <option value="deluxe">Deluxe</option>
                      <option value="presidential">Presidential Suite</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={roomFormData.description}
                    onChange={(e) => setRoomFormData({ ...roomFormData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="Describe the room features and layout..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price per Night *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={roomFormData.price_per_night}
                        onChange={(e) => setRoomFormData({ ...roomFormData, price_per_night: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Capacity (guests) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={roomFormData.capacity}
                      onChange={(e) => setRoomFormData({ ...roomFormData, capacity: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Maximum guests"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amenities (comma separated)
                  </label>
                  <input
                    type="text"
                    value={roomFormData.amenities}
                    onChange={(e) => setRoomFormData({ ...roomFormData, amenities: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., WiFi, TV, Air Conditioning, Mini Bar, Balcony"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Images (comma separated URLs)
                  </label>
                  <input
                    type="text"
                    value={roomFormData.images}
                    onChange={(e) => setRoomFormData({ ...roomFormData, images: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="room_is_available"
                    checked={roomFormData.is_available}
                    onChange={(e) => setRoomFormData({ ...roomFormData, is_available: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300"
                  />
                  <label htmlFor="room_is_available" className="text-sm font-medium text-gray-700">
                    Room is available for booking
                  </label>
                </div>

                <div className="flex gap-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setShowRoomForm(false)}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {selectedRoom ? 'Updating...' : 'Creating...'}
                      </div>
                    ) : (
                      selectedRoom ? 'Update Room' : 'Create Room'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Package Form Modal */}
      {showPackageForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedPackage ? 'Edit Package' : 'Add New Package'}
                </h2>
                <button
                  onClick={() => setShowPackageForm(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSavePackage} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    value={packageFormData.package_name}
                    onChange={(e) => setPackageFormData({ ...packageFormData, package_name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="e.g., Romantic Getaway, Business Package"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={packageFormData.description}
                    onChange={(e) => setPackageFormData({ ...packageFormData, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="Describe what's included in this package..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={packageFormData.price}
                        onChange={(e) => setPackageFormData({ ...packageFormData, price: e.target.value })}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        placeholder="0.00"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duration (nights) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={packageFormData.duration_nights}
                      onChange={(e) => setPackageFormData({ ...packageFormData, duration_nights: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Number of nights"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Guests *
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={packageFormData.max_guests}
                      onChange={(e) => setPackageFormData({ ...packageFormData, max_guests: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      placeholder="Maximum guests"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Type *
                  </label>
                  <select
                    value={packageFormData.room_type}
                    onChange={(e) => setPackageFormData({ ...packageFormData, room_type: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select room type</option>
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="twin">Twin</option>
                    <option value="suite">Suite</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="presidential">Presidential Suite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Inclusions (comma separated) *
                  </label>
                  <textarea
                    value={packageFormData.inclusions}
                    onChange={(e) => setPackageFormData({ ...packageFormData, inclusions: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows="3"
                    placeholder="e.g., Breakfast, WiFi, Airport Transfer, Spa Access, Welcome Drink"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Package Image URL
                  </label>
                  <input
                    type="url"
                    value={packageFormData.image_url}
                    onChange={(e) => setPackageFormData({ ...packageFormData, image_url: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="https://example.com/package-image.jpg"
                  />
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="package_is_active"
                    checked={packageFormData.is_active}
                    onChange={(e) => setPackageFormData({ ...packageFormData, is_active: e.target.checked })}
                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300"
                  />
                  <label htmlFor="package_is_active" className="text-sm font-medium text-gray-700">
                    Package is active and available for booking
                  </label>
                </div>

                <div className="flex gap-4 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => setShowPackageForm(false)}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        {selectedPackage ? 'Updating...' : 'Creating...'}
                      </div>
                    ) : (
                      selectedPackage ? 'Update Package' : 'Create Package'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelManagerDashboard;