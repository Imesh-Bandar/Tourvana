import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  HomeIcon,
  SparklesIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';
import api from '../../services/api';
import { getHeroImage, getCategoryIcon, getUnsplashImage } from '../../utils/imageUtils';

const HotelsBrowsePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    room_type: '',
    check_in_date: '',
    check_out_date: '',
    guests: '1',
    price_range: '',
    amenities: '',
    sort_by: 'rating',
    min_rating: ''
  });

  const [bookingForm, setBookingForm] = useState({
    check_in_date: '',
    check_out_date: '',
    number_of_guests: 1,
    number_of_rooms: 1,
    special_requests: ''
  });

  useEffect(() => {
    fetchHotels();
  }, [filters]);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const params = {
        page: 1,
        limit: 50,
      };

      if (filters.location) params.location = filters.location;
      if (filters.facilities) params.facilities = filters.facilities;
      if (filters.name) params.name = filters.name;

      // Use the public hotels endpoint that doesn't require authentication
      const response = await api.get('/public/hotels/rooms', { params });

      if (response.success) {
        const roomsData = response.data || [];
        setRooms(roomsData);
        
        // Extract unique hotels from rooms data
        const uniqueHotels = [];
        const hotelMap = new Map();
        
        roomsData.forEach(room => {
          const hotelId = room.hotel_manager_id?._id || room.hotel_manager_id;
          if (hotelId && !hotelMap.has(hotelId)) {
            const hotel = {
              _id: hotelId,
              name: room.hotel_manager_id?.name || room.hotel_manager_id?.roles?.hotel_manager?.hotel_name || 'Hotel',
              location: room.hotel_manager_id?.location || 'Location TBA',
              rooms: roomsData.filter(r => (r.hotel_manager_id?._id || r.hotel_manager_id) === hotelId)
            };
            hotelMap.set(hotelId, hotel);
            uniqueHotels.push(hotel);
          }
        });
        
        setProviders(uniqueHotels);
      }
    } catch (error) {
      console.error('Error fetching hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = (room) => {
    navigate('/booking/hotel-booking', {
      state: {
        room,
        bookingData: {
          check_in_date: filters.check_in_date || '',
          check_out_date: filters.check_out_date || '',
          number_of_guests: parseInt(filters.guests) || 1,
          number_of_rooms: 1
        }
      }
    });
  };

  const calculateNights = () => {
    if (!bookingForm.check_in_date || !bookingForm.check_out_date) return 0;
    const checkIn = new Date(bookingForm.check_in_date);
    const checkOut = new Date(bookingForm.check_out_date);
    const diffTime = Math.abs(checkOut - checkIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const calculateTotal = () => {
    if (!selectedRoom) return 0;
    const nights = calculateNights();
    const roomPrice = selectedRoom.price_per_night || 0;
    return nights * roomPrice * parseInt(bookingForm.number_of_rooms || 1);
  };

  const handleSubmitBooking = async () => {
    if (!selectedRoom) return;

    if (!bookingForm.check_in_date || !bookingForm.check_out_date) {
      alert('Please select check-in and check-out dates');
      return;
    }

    try {
      const bookingData = {
        hotel_id: selectedRoom.provider_id,
        room_id: selectedRoom.id,
        check_in_date: bookingForm.check_in_date,
        check_out_date: bookingForm.check_out_date,
        number_of_guests: parseInt(bookingForm.number_of_guests),
        number_of_rooms: parseInt(bookingForm.number_of_rooms),
        special_requests: bookingForm.special_requests
      };

      const response = await api.hotelBooking.createBooking(bookingData);

      if (response.success) {
        alert(`Hotel booked successfully! Booking ID: ${response.data.booking?.booking_number || response.data.booking?._id}`);
        setShowBookingModal(false);
        setBookingForm({
          check_in_date: '',
          check_out_date: '',
          number_of_guests: 1,
          number_of_rooms: 1,
          special_requests: ''
        });
        navigate('/tourist/bookings');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert(error.message || 'Failed to book hotel');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRoomTypeIcon = (type) => {
    const icons = {
      single: 'S',
      double: 'D',
      suite: 'ST',
      deluxe: 'DX',
      family: 'F',
      default: 'R'
    };
    return icons[type?.toLowerCase()] || icons.default;
  };

  const filteredRooms = rooms.filter(room => {
    // Search query filter
    if (filters.search_query) {
      const query = filters.search_query.toLowerCase();
      const roomName = (room.room_type || '').toLowerCase();
      const hotelName = (room.hotel_manager_id?.name || room.hotel_manager_id?.roles?.hotel_manager?.hotel_name || '').toLowerCase();
      const location = (room.hotel_manager_id?.location || '').toLowerCase();
      
      if (!roomName.includes(query) && !hotelName.includes(query) && !location.includes(query)) {
        return false;
      }
    }
    
    // Room type filter
    if (filters.room_type && room.room_type?.toLowerCase() !== filters.room_type.toLowerCase()) return false;
    
    // Guest capacity filter
    if (filters.guests && (room.capacity || 0) < parseInt(filters.guests)) return false;
    
    // Location filter
    if (filters.location) {
      const location = (room.hotel_manager_id?.location || '').toLowerCase();
      if (!location.includes(filters.location.toLowerCase())) return false;
    }
    
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${getHeroImage('hotels')})`
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
        </div>

        <div className="relative container-custom py-24">
          <div className="text-center text-white">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6 border border-white/20">
              <SparklesIcon className="w-4 h-4 mr-2" />
              Hotels & Accommodation
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Find Your Perfect
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                Stay
              </span>
            </h1>

            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed opacity-90">
              Discover comfortable accommodations, luxury resorts, and budget-friendly options for your perfect trip
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold">{providers.length}+</div>
                <div className="text-sm opacity-80">Hotels</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{rooms.length}+</div>
                <div className="text-sm opacity-80">Rooms Available</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">4.6</div>
                <div className="text-sm opacity-80">Avg Rating</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search hotels..."
                value={filters.search_query}
                onChange={(e) => setFilters({ ...filters, search_query: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Location */}
            <div className="relative">
              <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Location..."
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Check-in Date */}
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                placeholder="Check-in"
                value={filters.check_in_date}
                onChange={(e) => setFilters({ ...filters, check_in_date: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Check-out Date */}
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                placeholder="Check-out"
                value={filters.check_out_date}
                onChange={(e) => setFilters({ ...filters, check_out_date: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            <FunnelIcon className="w-5 h-5" />
            {showFilters ? 'Hide' : 'Show'} Advanced Filters
          </button>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium mb-2">Room Type</label>
                <select
                  value={filters.room_type}
                  onChange={(e) => setFilters({ ...filters, room_type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">All Types</option>
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                  <option value="deluxe">Deluxe</option>
                  <option value="family">Family</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Guests</label>
                <div className="relative">
                  <UserGroupIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    min="1"
                    value={filters.guests}
                    onChange={(e) => setFilters({ ...filters, guests: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Price Range</label>
                <div className="flex gap-2">
                  {['$', '$$', '$$$'].map((range, idx) => (
                    <button
                      key={range}
                      onClick={() => setFilters({ ...filters, price_range: ['low', 'medium', 'high'][idx] })}
                      className={`px-4 py-2 rounded-lg border ${filters.price_range === ['low', 'medium', 'high'][idx]
                        ? 'bg-blue-500 text-white'
                        : 'bg-white hover:bg-gray-50'
                        }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Min Rating</label>
                <div className="flex gap-2">
                  {[3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFilters({ ...filters, min_rating: rating.toString() })}
                      className={`flex items-center gap-1 px-3 py-2 rounded-lg border ${filters.min_rating === rating.toString()
                        ? 'bg-blue-500 text-white'
                        : 'bg-white hover:bg-gray-50'
                        }`}
                    >
                      <StarIcon className="w-4 h-4" />
                      {rating}+
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => (
              <div
                key={room._id || room.id}
                className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="h-48 bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <span className="text-6xl font-bold text-white">{getRoomTypeIcon(room.room_type)}</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-1">
                    {room.hotel_manager_id?.name || room.hotel_manager_id?.roles?.hotel_manager?.hotel_name || 'Hotel'}
                  </h3>
                  <p className="text-sm text-slate-600 mb-3">
                    {room.room_type || 'Standard'} Room #{room.room_number || 'N/A'}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPinIcon className="w-4 h-4" />
                      <span className="truncate">{room.hotel_manager_id?.location || 'Location TBA'}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <UserGroupIcon className="w-4 h-4" />
                      <span>Max {room.capacity || 2} guests</span>
                    </div>

                    {room.amenities && room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {room.amenities.slice(0, 3).map((amenity, idx) => (
                          <span
                            key={`${room._id || room.id}-amenity-${idx}`}
                            className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded"
                          >
                            {amenity}
                          </span>
                        ))}
                        {room.amenities.length > 3 && (
                          <span className="px-2 py-1 bg-gray-50 text-gray-700 text-xs rounded">
                            +{room.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-2xl font-bold text-blue-600">
                        ${room.price_per_night?.toFixed(2) || '0.00'}
                      </span>
                      <span className="text-sm text-slate-600"> / night</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <StarIcon className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span className="text-sm font-semibold text-slate-700">4.5</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleBookRoom(room)}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredRooms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No rooms found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-3">
                  <span>{getRoomTypeIcon(selectedRoom.room_type)}</span>
                  Book Room
                </h2>
                <p className="text-gray-600 mt-1">{selectedRoom.hotel_name}</p>
              </div>
              <button
                onClick={() => {
                  setShowBookingModal(false);
                  setBookingForm({
                    check_in_date: '',
                    check_out_date: '',
                    number_of_guests: 1,
                    number_of_rooms: 1,
                    special_requests: ''
                  });
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Room Details */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">Room Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Type:</span>
                    <span className="font-medium capitalize">{selectedRoom.room_type || 'Standard'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Number:</span>
                    <span className="font-medium">{selectedRoom.room_number || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Max Occupancy:</span>
                    <span className="font-medium">{selectedRoom.max_occupancy || 2} guests</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price per night:</span>
                    <span className="font-semibold text-blue-600">
                      ${selectedRoom.price_per_night?.toFixed(2) || '0.00'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Check-in Date</label>
                  <input
                    type="date"
                    value={bookingForm.check_in_date}
                    onChange={(e) => setBookingForm({ ...bookingForm, check_in_date: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Check-out Date</label>
                  <input
                    type="date"
                    value={bookingForm.check_out_date}
                    onChange={(e) => setBookingForm({ ...bookingForm, check_out_date: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Number of Guests</label>
                  <input
                    type="number"
                    min="1"
                    max={selectedRoom.capacity || 10}
                    value={bookingForm.number_of_guests}
                    onChange={(e) => setBookingForm({ ...bookingForm, number_of_guests: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Number of Rooms</label>
                  <input
                    type="number"
                    min="1"
                    value={bookingForm.number_of_rooms}
                    onChange={(e) => setBookingForm({ ...bookingForm, number_of_rooms: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Special Requests (Optional)</label>
                <textarea
                  value={bookingForm.special_requests}
                  onChange={(e) => setBookingForm({ ...bookingForm, special_requests: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Any special requirements..."
                />
              </div>

              {/* Booking Summary */}
              {bookingForm.check_in_date && bookingForm.check_out_date && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Booking Summary</h3>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Number of nights:</span>
                      <span className="font-medium">{calculateNights()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Price per night:</span>
                      <span className="font-medium">${selectedRoom.price_per_night?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Number of rooms:</span>
                      <span className="font-medium">{bookingForm.number_of_rooms}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-blue-600">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowBookingModal(false);
                    setBookingForm({
                      check_in_date: '',
                      check_out_date: '',
                      number_of_guests: 1,
                      number_of_rooms: 1,
                      special_requests: ''
                    });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitBooking}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelsBrowsePage;
