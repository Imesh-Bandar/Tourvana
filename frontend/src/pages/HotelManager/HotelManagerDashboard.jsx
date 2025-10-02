// src/pages/hotel/HotelManagerDashboard.jsx
// UPDATED: Tabs order = Rooms → Packages → Bookings → Calendar
// UPDATED: Default active tab is 'rooms'
// NEW: Rooms tab has a server-side filter/search bar (room_type, location, min/max price, amenities)
// NEW: Debounced requests to /api/v1/rooms/search (400ms)
// NEW: Gracefully handles 404 "No rooms found matching the criteria" from backend

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { hotelBookingAPI, hotelRoomsAPI, hotelPackagesAPI } from '../../services/api';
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

const HotelManagerDashboard = () => {
  const { user } = useContext(AuthContext);

  // UPDATED: default to 'rooms'
  const [activeTab, setActiveTab] = useState('rooms');

  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Bookings filters (unchanged)
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showBookingDetails, setShowBookingDetails] = useState(false);

  // ===== Rooms modal + editing state =====
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [isEditingRoom, setIsEditingRoom] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [savingRoom, setSavingRoom] = useState(false);

  // Rooms create/edit form (location is string)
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

  // NEW: structured Rooms search filters (maps exactly to your backend query)
  // backend accepts: room_type, min_price, max_price, location, amenities
  const [roomFilters, setRoomFilters] = useState({
    room_type: '',
    location: '',
    min_price: '',
    max_price: '',
    amenities: '' // comma-separated
  });

  // NEW: debounced version of roomFilters to avoid spamming the API
  const [debouncedRoomFilters, setDebouncedRoomFilters] = useState(roomFilters);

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

  // NEW: debounce filters (400ms)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedRoomFilters(roomFilters), 400);
    return () => clearTimeout(t);
  }, [roomFilters]);

  useEffect(() => {
    if (activeTab === 'rooms') {
      fetchRooms(); // reads debouncedRoomFilters
    } else if (activeTab === 'packages') {
      fetchRooms();   // for room_ids multiselect in package modal
      fetchPackages();
    } else if (activeTab === 'bookings') {
      fetchBookings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedStatus, debouncedRoomFilters]);

  // ---------- Bookings ----------
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};
      const response = await hotelBookingAPI.getManagerBookings(params);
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
    } finally {
      setLoading(false);
    }
  };

  // ---------- Rooms ----------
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

  const hasAnyRoomFilter = (f) =>
    (f.room_type && f.room_type.trim()) ||
    (f.location && f.location.trim()) ||
    (f.min_price && String(f.min_price).trim()) ||
    (f.max_price && String(f.max_price).trim()) ||
    (f.amenities && f.amenities.trim());

  const fetchRooms = async () => {
    try {
      setLoading(true);

      // Build params for your backend
      const params = {};

      // OPTIONAL: include manager_id (if your /search handler supports it)
      if (user?.managerId || user?._id) params.manager_id = user?.managerId || user?._id;

      // Map debounced filters straight to backend
      const f = debouncedRoomFilters;
      if (f.room_type) params.room_type = f.room_type;
      if (f.location) params.location = f.location;
      if (f.min_price) params.min_price = f.min_price;
      if (f.max_price) params.max_price = f.max_price;
      if (f.amenities) params.amenities = f.amenities; // comma-separated

      // If at least one filter is present → call /rooms/search
      // Otherwise → call normal GET /rooms to list everything
      let res;
      if (hasAnyRoomFilter(f)) {
        // NEW: call your search endpoint
        res = await hotelRoomsAPI.searchRooms(params); // <-- see services/api snippet below
      } else {
        res = await hotelRoomsAPI.getAll(params);
      }

      const list = normalizeRoomsResponse(res);
      setRooms(Array.isArray(list) ? list : []);
    } catch (error) {
      // Gracefully handle 404 from /search
      if (error?.response?.status === 404) {
        setRooms([]);
      } else {
        console.error('Error fetching rooms:', error);
        setRooms([]);
      }
    } finally {
      setLoading(false);
    }
  };

  // ---------- Packages ----------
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
      if (user?.managerId || user?._id) {
        params.manager_id = user?.managerId || user?._id;
      }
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

  // ---------- Booking actions ----------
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

  // ---------- Rooms actions ----------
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

  const openEditRoom = (r) => {
    setIsEditingRoom(true);
    setEditingRoomId(r._id);
    setRoomForm({
      room_type: r.room_type || 'standard',
      description: r.description || '',
      price_per_night: Number(r.price_per_night || 0),
      capacity: Number(r.capacity || 1),
      amenities: Array.isArray(r.amenities) ? r.amenities.join(', ') : (r.amenities || ''),
      images: Array.isArray(r.images) ? r.images.join(', ') : (r.images || ''),
      is_available: Boolean(r.is_available),
      location: r.location || user?.location || ''
    });
    setRoomModalOpen(true);
  };

  const closeRoomModal = () => setRoomModalOpen(false);

  const saveRoom = async (payload) => {
    try {
      setSavingRoom(true);
      const body = {
        ...payload,
        manager_id: user?.managerId || user?._id
      };
      if (isEditingRoom && editingRoomId) {
        await hotelRoomsAPI.update(editingRoomId, body);
        alert('Room updated');
      } else {
        await hotelRoomsAPI.create(body);
        alert('Room created');
      }
      closeRoomModal();
      await fetchRooms();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Save failed');
    } finally {
      setSavingRoom(false);
    }
  };

  const deleteRoom = async (id) => {
    if (!confirm('Delete this room?')) return;
    try {
      await hotelRoomsAPI.remove(id);
      alert('Room deleted');
      await fetchRooms();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Delete failed');
    }
  };

  // ---------- Packages actions ----------
  const openAddPackage = () => {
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
  };

  const openEditPackage = (p) => {
    setIsEditingPackage(true);
    setEditingPackageId(p._id);
    setPackageForm({
      name: p.name || '',
      description: p.description || '',
      package_type: p.package_type || 'standard',
      price_per_night: Number(p.price_per_night || 0),
      max_people: Number(p.max_people || 1),
      amenities: Array.isArray(p.amenities) ? p.amenities.join(', ') : (p.amenities || ''),
      images: Array.isArray(p.images) ? p.images.join(', ') : (p.images || ''),
      room_ids: Array.isArray(p.room_ids)
        ? p.room_ids.map((r) => (typeof r === 'string' ? r : r?._id)).filter(Boolean)
        : []
    });
    if (rooms.length === 0) fetchRooms();
    setPackageModalOpen(true);
  };

  const closePackageModal = () => setPackageModalOpen(false);

  const savePackage = async (payload) => {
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

      closePackageModal();
      await fetchPackages();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Save failed');
    } finally {
      setSavingPackage(false);
    }
  };

  const deletePackage = async (id) => {
    if (!confirm('Delete this package?')) return;
    try {
      await hotelPackagesAPI.remove(id);
      alert('Package deleted');
      await fetchPackages();
    } catch (e) {
      console.error(e);
      alert(e.message || 'Delete failed');
    }
  };

  // ---------- UI helpers ----------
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
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredBookings = bookings.filter(booking =>
    booking.tourist_id?.name?.toLowerCase?.().includes(searchTerm.toLowerCase()) ||
    booking.booking_number?.toLowerCase?.().includes(searchTerm.toLowerCase()) ||
    booking.primary_guest?.name?.toLowerCase?.().includes(searchTerm.toLowerCase())
  );

  // ---------- Render ----------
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

      {/* Tabs (ORDER: Rooms → Packages → Bookings → Calendar) */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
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

      {/* Rooms Management Tab (FIRST) */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Manage Rooms</h2>
              <button
                onClick={openAddRoom}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2"
              >
                <PlusIcon className="w-5 h-5" />
                Add Room
              </button>
            </div>

            {/* NEW: Server-side filter/search bar */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {/* room_type */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Room Type</label>
                  <select
                    value={roomFilters.room_type}
                    onChange={(e) => setRoomFilters((f) => ({ ...f, room_type: e.target.value }))}
                    className="w-full border rounded-lg px-3 py-2"
                  >
                    <option value="">Any</option>
                    <option value="standard">standard</option>
                    <option value="deluxe">deluxe</option>
                    <option value="suite">suite</option>
                    <option value="family">family</option>
                    <option value="business">business</option>
                  </select>
                </div>

                {/* location */}
                <div className="relative">
                  <label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
                  <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={roomFilters.location}
                      onChange={(e) => setRoomFilters((f) => ({ ...f, location: e.target.value }))}
                      placeholder="Colombo, Kandy..."
                      className="w-full pl-9 pr-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                {/* min_price */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Min Price</label>
                  <input
                    type="number"
                    min="0"
                    value={roomFilters.min_price}
                    onChange={(e) => setRoomFilters((f) => ({ ...f, min_price: e.target.value }))}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="0"
                  />
                </div>

                {/* max_price */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Max Price</label>
                  <input
                    type="number"
                    min="0"
                    value={roomFilters.max_price}
                    onChange={(e) => setRoomFilters((f) => ({ ...f, max_price: e.target.value }))}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="500"
                  />
                </div>

                {/* amenities */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Amenities (comma-separated)</label>
                  <input
                    type="text"
                    value={roomFilters.amenities}
                    onChange={(e) => setRoomFilters((f) => ({ ...f, amenities: e.target.value }))}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="Wi-Fi,Spa,Pool"
                  />
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setRoomFilters({ room_type: '', location: '', min_price: '', max_price: '', amenities: '' })}
                  className="px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                  Clear Filters
                </button>
                <span className="text-xs text-gray-500 self-center">
                  Searches are debounced ~400ms after you stop typing.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : rooms.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                {hasAnyRoomFilter(debouncedRoomFilters) ? 'No matching rooms.' : 'No rooms yet. Click “Add Room”.'}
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

      {/* Packages Tab (SECOND) */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">Manage Packages</h2>
            <button
              onClick={openAddPackage}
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
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {p.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {p.package_type || '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${Number(p.price_per_night || 0).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {p.max_people ?? '-'}
                        </td>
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
                              onClick={() => openEditPackage(p)}
                              className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg"
                              title="Edit"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => deletePackage(p._id)}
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

      {/* Bookings Tab (THIRD) */}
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

      {/* Calendar Tab (LAST) */}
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

      {/* Rooms Create/Edit Modal (uses `location`) */}
      <RoomFormModal
        isOpen={roomModalOpen}
        mode={isEditingRoom ? 'edit' : 'create'}
        initialValues={roomForm}
        onClose={closeRoomModal}
        onSubmit={saveRoom}
        isSubmitting={savingRoom}
      />

      {/* Packages Create/Edit Modal */}
      <PackageFormModal
        isOpen={packageModalOpen}
        mode={isEditingPackage ? 'edit' : 'create'}
        initialValues={packageForm}
        onClose={closePackageModal}
        onSubmit={savePackage}
        isSubmitting={savingPackage}
        rooms={rooms}
      />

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
                  <p className="text-lg font-semibold">{selectedBooking.booking_number || selectedBooking._id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Confirmation Code</label>
                  <p className="text-lg font-semibold">{selectedBooking.confirmation_code || '-'}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Guest Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Name</label>
                    <p>{selectedBooking.primary_guest?.name || selectedBooking.user_id?.name || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p>{selectedBooking.primary_guest?.phone || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p>{selectedBooking.primary_guest?.email || selectedBooking.user_id?.email || '-'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Number of Guests</label>
                    <p>{selectedBooking.number_of_guests ?? selectedBooking.max_people ?? '-'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Stay Details</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-in</label>
                    <p>{formatDate(selectedBooking.check_in_date || selectedBooking.start_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Check-out</label>
                    <p>{formatDate(selectedBooking.check_out_date || selectedBooking.end_date)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Nights</label>
                    <p>{selectedBooking.number_of_nights || '-'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span>Room/Package Charges</span>
                  <span className="font-semibold">${Number(selectedBooking.total_amount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Service Charges</span>
                  <span className="font-semibold">${Number(selectedBooking.service_charges || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Tax</span>
                  <span className="font-semibold">${Number(selectedBooking.tax || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-lg font-bold text-orange-600">${Number(selectedBooking.total_amount || 0).toFixed(2)}</span>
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
    </div>
  );
};

export default HotelManagerDashboard;
