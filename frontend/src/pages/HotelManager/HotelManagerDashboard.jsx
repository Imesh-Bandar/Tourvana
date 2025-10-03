// src/pages/hotel/HotelManagerDashboard.jsx
// UPDATED: integrates booking moderation (approve/reject/check-in/out)
// NEW: Edit/Delete booking actions using roomBookingsAPI (generic updater/deleter)
// NEW: Extracted details modal into <BookingDetailsModal />
// NEW: Added <BookingEditModal /> to update bookings
// NOTE: If your generic update/delete endpoints live under different paths,
//       adjust the roomBookingsAPI in services/api (see steps at the end).

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { hotelBookingAPI, hotelRoomsAPI, hotelPackagesAPI, roomBookingsAPI } from '../../services/api'; // NEW: roomBookingsAPI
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
} from '@heroicons/react/24/outline';
import RoomFormModal from '../../components/hotel/RoomFormModal';
import PackageFormModal from '../../components/hotel/PackageFormModal';

// NEW: booking modals
import BookingDetailsModal from '../../components/hotel/BookingDetailsModal';
import BookingEditModal from '../../components/hotel/BookingEditModal';

const HotelManagerDashboard = () => {
  const { user } = useContext(AuthContext);

  // DEFAULT TAB IS ROOMS
  const [activeTab, setActiveTab] = useState('rooms');

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Bookings filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Details modal
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);

  // NEW: Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editBookingInitial, setEditBookingInitial] = useState(null);
  const [savingBooking, setSavingBooking] = useState(false);

  // ===== Rooms modal + editing state =====
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [isEditingRoom, setIsEditingRoom] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [savingRoom, setSavingRoom] = useState(false);

  // Rooms form
  const [roomForm, setRoomForm] = useState({
    room_type: 'standard',
    description: '',
    price_per_night: 0,
    capacity: 1,
    amenities: '',
    images: '',
    is_available: true,
    location: ''
  });

  // NEW: Rooms search input (server-side search)
  const [roomSearch, setRoomSearch] = useState('');
  const [debouncedRoomSearch, setDebouncedRoomSearch] = useState('');

  // ===== Packages modal + editing state =====
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [isEditingPackage, setIsEditingPackage] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState(null);
  const [savingPackage, setSavingPackage] = useState(false);
  const [packageForm, setPackageForm] = useState({
    name: '',
    description: '',
    package_type: 'standard',
    price_per_night: 0,
    max_people: 1,
    amenities: '',
    images: '',
    room_ids: []
  });

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    checkedInGuests: 0,
    totalRevenue: 0
  });

  // Debounce room search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedRoomSearch(roomSearch.trim()), 400);
    return () => clearTimeout(t);
  }, [roomSearch]);

  useEffect(() => {
    if (activeTab === 'rooms') {
      fetchRooms(); // includes manager/location + debounced search
    } else if (activeTab === 'packages') {
      fetchRooms();
      fetchPackages();
    } else if (activeTab === 'bookings') {
      fetchBookings(); // loads manager bookings
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedStatus, debouncedRoomSearch]);

  /* ===================== BOOKINGS ===================== */

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await hotelBookingAPI.getManagerBookings(params); // GET /api/v1/bookings/manager
      if (response?.success) {
        const list = response?.data?.bookings ?? response?.bookings ?? [];
        const safeList = Array.isArray(list) ? list : [];
        setBookings(safeList);
        calculateStats(safeList);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (bookingsList) => {
    const s = {
      totalBookings: bookingsList.length,
      pendingBookings: bookingsList.filter(b => b.status === 'pending').length,
      confirmedBookings: bookingsList.filter(b => b.status === 'confirmed').length,
      checkedInGuests: bookingsList.filter(b => b.status === 'checked_in').length,
      totalRevenue: bookingsList
        .filter(b => ['confirmed', 'checked_in', 'checked_out'].includes(b.status))
        .reduce((sum, b) => sum + (b.total_amount || 0), 0)
    };
    setStats(s);
  };

  // APPROVE
  const handleAcceptBooking = async (bookingId) => {
    if (!confirm('Accept this booking?')) return;
    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'confirmed',
        manager_response: 'Booking confirmed! We look forward to hosting you.'
      }); // PUT /api/v1/bookings/:id/status
      if (response.success) {
        alert('Booking accepted successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert('Failed to accept booking');
    }
  };

  // REJECT
  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Please enter reason for rejection:');
    if (!reason) return;
    try {
      const response = await hotelBookingAPI.updateStatus(bookingId, {
        status: 'rejected',
        manager_response: reason
      }); // PUT /api/v1/bookings/:id/status
      if (response.success) {
        alert('Booking rejected');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error rejecting booking:', error);
      alert('Failed to reject booking');
    }
  };

  // CHECK-IN
  const handleCheckIn = async (bookingId) => {
    if (!confirm('Check in this guest?')) return;
    try {
      const response = await hotelBookingAPI.checkIn(bookingId); // POST /api/v1/bookings/:id/checkin
      if (response.success) {
        alert('Guest checked in successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Failed to check in guest');
    }
  };

  // CHECK-OUT
  const handleCheckOut = async (bookingId) => {
    const extraCharges = prompt('Enter extra charges (if any, or 0):');
    if (extraCharges === null) return;
    try {
      const response = await hotelBookingAPI.checkOut(bookingId, {
        extra_charges: parseFloat(extraCharges) || 0
      }); // POST /api/v1/bookings/:id/checkout
      if (response.success) {
        alert('Guest checked out successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error checking out:', error);
      alert('Failed to check out guest');
    }
  };

  // DETAILS
  const viewBookingDetails = async (bookingId) => {
    try {
      const response = await hotelBookingAPI.getBookingDetails(bookingId); // GET /api/v1/bookings/:id
      if (response.success) {
        setSelectedBooking(response.data.booking);
        setShowBookingDetails(true);
      }
    } catch (error) {
      console.error('Error fetching booking details:', error);
      alert('Failed to load booking details');
    }
  };

  // NEW: EDIT (open modal)
  const openEditBooking = (b) => {
    // Normalize fields for the edit modal (handles both schemas: check_in_date or start_date)
    setEditBookingInitial({
      _id: b._id,
      // prefer start/end_date if present, fallback to check_in/out_date
      start_date: b.start_date || b.check_in_date,
      end_date: b.end_date || b.check_out_date,
      total_amount: Number(b.total_amount || 0),
      number_of_guests: b.number_of_guests || b.max_people || 1,
      manager_response: b.manager_response || '',
    });
    setEditModalOpen(true);
  };

  // NEW: EDIT (save)
  const saveBooking = async (payload) => {
    try {
      setSavingBooking(true);
      // NOTE: Generic updater from your room_bookingController:
      // PATCH /api/v1/rooms/bookings/:id
      await roomBookingsAPI.update(payload._id, {
        // Send fields your backend accepts; adjust as needed:
        start_date: payload.start_date,
        end_date: payload.end_date,
        total_amount: Number(payload.total_amount || 0),
        number_of_guests: Number(payload.number_of_guests || 1),
        manager_response: payload.manager_response || undefined,
      });
      alert('Booking updated');
      setEditModalOpen(false);
      await fetchBookings();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Update failed');
    } finally {
      setSavingBooking(false);
    }
  };

  // NEW: DELETE booking
  const deleteBooking = async (id) => {
    if (!confirm('Delete this booking? This cannot be undone.')) return;
    try {
      // DELETE /api/v1/rooms/bookings/:id (room_bookingController)
      await roomBookingsAPI.remove(id);
      alert('Booking deleted');
      await fetchBookings();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Delete failed');
    }
  };

  /* ===================== ROOMS ===================== */

  const normalizeRoomsResponse = (res) => {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.rooms)) return res.data.rooms;
    if (Array.isArray(res?.rooms)) return res.rooms;
    if (Array.isArray(res?.data?.items)) return res.data.items;
    const candidate = Object.values(res || {}).find(
      (v) => Array.isArray(v) && (v.length === 0 || typeof v[0] === 'object')
    );
    if (Array.isArray(candidate)) return candidate;
    return [];
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = {};
      if (user?.managerId || user?._id) params.manager_id = user?.managerId || user?._id;
      if (debouncedRoomSearch) params.search = debouncedRoomSearch;

      const res = await hotelRoomsAPI.getAll(params);
      const list = normalizeRoomsResponse(res);
      setRooms(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  /* ===================== PACKAGES ===================== */

  const normalizePackagesResponse = (res) => {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res?.data?.packages)) return res.data.packages;
    if (Array.isArray(res?.packages)) return res.packages;
    if (Array.isArray(res?.data?.items)) return res.data.items;
    return [];
  };

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const params = {};
      if (user?.managerId || user?._id) params.manager_id = user?.managerId || user?._id;
      const res = await hotelPackagesAPI.getAll(params);
      const list = normalizePackagesResponse(res);
      setPackages(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error('Error fetching packages:', error);
      setPackages([]);
    } finally {
      setLoading(false);
    }
  };

  /* ===================== UI HELPERS ===================== */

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
    if (!dateString) return '-';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const filteredBookings = bookings.filter((booking) => {
    const q = searchTerm.toLowerCase();
    return (
      booking.tourist_id?.name?.toLowerCase?.().includes(q) ||
      booking.user_id?.name?.toLowerCase?.().includes(q) ||
      booking.booking_number?.toLowerCase?.().includes(q) ||
      booking.primary_guest?.name?.toLowerCase?.().includes(q)
    );
  });

  /* ===================== RENDER ===================== */

  // Place this function before the return statement and before its usage
  const openAddRoom = () => {
    setIsEditingRoom(false);
    setEditingRoomId(null);
    setRoomForm({
      room_type: 'standard',
      description: '',
      price_per_night: 0,
      capacity: 1,
      amenities: '',
      images: '',
      is_available: true,
      location: user?.location || ''
    });
    setRoomModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Hotel Manager Dashboard</h1>
        <p className="text-gray-600">Manage your hotel rooms, packages, and bookings</p>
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
              onClick={() => setActiveTab('rooms')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'rooms' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Rooms Management
            </button>
            <button
              onClick={() => setActiveTab('packages')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'packages' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Packages
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'bookings' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Bookings
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'calendar' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Calendar
            </button>
          </nav>
        </div>
      </div>

      {/* Rooms */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <h2 className="text-xl font-bold">Manage Rooms</h2>

            {/* Search rooms (server-side) */}
            <div className="flex-1 md:max-w-md relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search rooms by type, description, amenities, location…"
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <button
              onClick={openAddRoom}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Room
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : rooms.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                {debouncedRoomSearch ? 'No matching rooms.' : 'No rooms yet. Click “Add Room”.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price / Night</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Available</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Updated</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {rooms.map((r) => (
                      <tr key={r._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{r.location || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {r.room_type}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {(r.description || '').length > 80
                            ? `${r.description.slice(0, 80)}…`
                            : (r.description || '-')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{r.capacity}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${Number(r.price_per_night || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              r.is_available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {r.is_available ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {r.updatedAt ? formatDate(r.updatedAt) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditRoom(r)}
                              className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                              title="Edit"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => deleteRoom(r._id)}
                              className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                              title="Delete"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Packages */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Manage Packages</h2>
            <button
              onClick={() => {
                setIsEditingPackage(false);
                setEditingPackageId(null);
                setPackageForm({
                  name: '',
                  description: '',
                  package_type: 'standard',
                  price_per_night: 0,
                  max_people: 1,
                  amenities: '',
                  images: '',
                  room_ids: []
                });
                if (rooms.length === 0) fetchRooms();
                setPackageModalOpen(true);
              }}
              className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Add Package
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : packages.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                No packages yet. Click “Add Package”.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price / Night</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Max People</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rooms</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amenities</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Updated</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {packages.map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{p.package_type || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${Number(p.price_per_night || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{p.max_people ?? '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {Array.isArray(p.room_ids) ? p.room_ids.length : 0}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {Array.isArray(p.amenities) && p.amenities.length
                            ? p.amenities.slice(0, 3).join(', ') + (p.amenities.length > 3 ? '…' : '')
                            : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {p.updatedAt ? formatDate(p.updatedAt) : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setIsEditingPackage(true);
                                setEditingPackageId(p._id);
                                setPackageForm({
                                  name: p.name || '',
                                  description: p.description || '',
                                  package_type: p.package_type || 'standard',
                                  price_per_night: Number(p.price_per_night || 0),
                                  max_people: Number(p.max_people || 1),
                                  amenities: Array.isArray(p.amenities)
                                    ? p.amenities.join(', ')
                                    : (p.amenities || ''),
                                  images: Array.isArray(p.images)
                                    ? p.images.join(', ')
                                    : (p.images || ''),
                                  room_ids: Array.isArray(p.room_ids)
                                    ? p.room_ids.map((r) => (typeof r === 'string' ? r : r?._id)).filter(Boolean)
                                    : []
                                });
                                if (rooms.length === 0) fetchRooms();
                                setPackageModalOpen(true);
                              }}
                              className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                              title="Edit"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => {
                                if (!confirm('Delete this package?')) return;
                                hotelPackagesAPI.remove(p._id)
                                  .then(() => {
                                    alert('Package deleted');
                                    fetchPackages();
                                  })
                                  .catch((e) => {
                                    console.error(e);
                                    alert(e.message || 'Delete failed');
                                  });
                              }}
                              className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                              title="Delete"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bookings */}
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
                {['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'rejected'].map((status) => (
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
                            {booking.booking_number || booking._id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {booking.primary_guest?.name || booking.tourist_id?.name || booking.user_id?.name || '-'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {booking.primary_guest?.email || booking.tourist_id?.email || booking.user_id?.email || '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_in_date || booking.start_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(booking.check_out_date || booking.end_date)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {booking.number_of_guests || booking.max_people || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                            ${Number(booking.total_amount || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={getStatusBadgeClass(booking.status)}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              {/* Details */}
                              {/* <button
                                onClick={() => viewBookingDetails(booking._id)}
                                className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                                title="View Details"
                              >
                                <EyeIcon className="w-5 h-5" />
                              </button> */}

                              {/* Edit */}
                              {/* <button
                                onClick={() => openEditBooking(booking)}
                                className="text-indigo-600 hover:text-indigo-800 p-2 hover:bg-indigo-50 rounded-lg"
                                title="Edit"
                              >
                                <PencilIcon className="w-5 h-5" />
                              </button> */}

                              {/* Delete */}
                              {/* <button
                                onClick={() => deleteBooking(booking._id)}
                                className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg"
                                title="Delete"
                              >
                                <TrashIcon className="w-5 h-5" />
                              </button> */}

                              {/* Workflow buttons */}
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

      {/* Calendar */}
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

      {/* Rooms Create/Edit Modal */}
      <RoomFormModal
        isOpen={roomModalOpen}
        mode={isEditingRoom ? 'edit' : 'create'}
        initialValues={roomForm}
        onClose={() => setRoomModalOpen(false)}
        onSubmit={async (payload) => {
          try {
            setSavingRoom(true);
            const body = { ...payload, manager_id: user?.managerId || user?._id };
            if (isEditingRoom && editingRoomId) {
              await hotelRoomsAPI.update(editingRoomId, body);
              alert('Room updated');
            } else {
              await hotelRoomsAPI.create(body);
              alert('Room created');
            }
            setRoomModalOpen(false);
            await fetchRooms();
          } catch (e) {
            console.error(e);
            alert(e.message || 'Save failed');
          } finally {
            setSavingRoom(false);
          }
        }}
        isSubmitting={savingRoom}
      />

      {/* Packages Create/Edit Modal */}
      <PackageFormModal
        isOpen={packageModalOpen}
        mode={isEditingPackage ? 'edit' : 'create'}
        initialValues={packageForm}
        onClose={() => setPackageModalOpen(false)}
        onSubmit={async (payload) => {
          try {
            setSavingPackage(true);
            const body = {
              ...payload,
              manager_id: user?.managerId || user?._id,
              amenities: typeof payload.amenities === 'string'
                ? payload.amenities.split(',').map(s => s.trim()).filter(Boolean)
                : (payload.amenities || []),
              images: typeof payload.images === 'string'
                ? payload.images.split(',').map(s => s.trim()).filter(Boolean)
                : (payload.images || []),
              room_ids: Array.isArray(payload.room_ids) ? payload.room_ids : []
            };
            if (isEditingPackage && editingPackageId) {
              await hotelPackagesAPI.update(editingPackageId, body);
              alert('Package updated');
            } else {
              await hotelPackagesAPI.create(body);
              alert('Package created');
            }
            setPackageModalOpen(false);
            await fetchPackages();
          } catch (e) {
            console.error(e);
            alert(e.message || 'Save failed');
          } finally {
            setSavingPackage(false);
          }
        }}
        isSubmitting={savingPackage}
        rooms={rooms}
      />

      {/* Booking Details Modal (VIEW + workflow actions) */}
      <BookingDetailsModal
        isOpen={showBookingDetails}
        booking={selectedBooking}
        onClose={() => setShowBookingDetails(false)}
        onAccept={() => {
          if (selectedBooking) handleAcceptBooking(selectedBooking._id);
          setShowBookingDetails(false);
        }}
        onReject={() => {
          if (selectedBooking) handleRejectBooking(selectedBooking._id);
          setShowBookingDetails(false);
        }}
        onCheckIn={() => {
          if (selectedBooking) handleCheckIn(selectedBooking._id);
          setShowBookingDetails(false);
        }}
        onCheckOut={() => {
          if (selectedBooking) handleCheckOut(selectedBooking._id);
          setShowBookingDetails(false);
        }}
      />

      {/* Booking Edit Modal (UPDATE) */}
      <BookingEditModal
        isOpen={editModalOpen}
        initialValues={editBookingInitial}
        onClose={() => setEditModalOpen(false)}
        onSubmit={saveBooking}
        isSubmitting={savingBooking}
      />
    </div>
  );
};

export default HotelManagerDashboard;
