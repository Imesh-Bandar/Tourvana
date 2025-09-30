import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchAPI, hotelBookingAPI } from '../../services/api';
import {
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  MapPinIcon,
  StarIcon,
  UserGroupIcon,
  WifiIcon,
  CarIcon,
  BuildingOfficeIcon,
  HomeIcon
} from '@heroicons/react/24/outline';

const HotelsBrowsePage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    check_in_date: '',
    check_out_date: '',
    guests: 1,
    rooms: 1,
    price_range: '',
    star_rating: '',
    amenities: []
  });

  const [bookingData, setBookingData] = useState({
    check_in_date: '',
    check_out_date: '',
    number_of_rooms: 1,
    number_of_guests: 1,
    room_type: '',
    special_requests: '',
    guest_names: ['']
  });

  useEffect(() => {
    fetchHotels();
  }, [filters]);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      
      // Sample hotels data since API might not have hotels CRUD
      const sampleHotels = [
        {
          _id: '1',
          name: 'Grand Plaza Hotel',
          description: 'Luxury hotel in the heart of downtown with stunning city views and world-class amenities.',
          location: 'Downtown, New York',
          address: '123 Main Street, New York, NY 10001',
          star_rating: 5,
          rating: 4.8,
          review_count: 1250,
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Room Service', 'Parking', 'Business Center'],
          room_types: [
            {
              type: 'Standard Room',
              description: 'Comfortable room with city view',
              price_per_night: 199,
              max_occupancy: 2,
              amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar'],
              available: true
            },
            {
              type: 'Deluxe Suite',
              description: 'Spacious suite with separate living area',
              price_per_night: 349,
              max_occupancy: 4,
              amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Kitchenette', 'Balcony'],
              available: true
            },
            {
              type: 'Presidential Suite',
              description: 'Ultimate luxury with panoramic views',
              price_per_night: 799,
              max_occupancy: 6,
              amenities: ['WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Full Kitchen', 'Balcony', 'Butler Service'],
              available: false
            }
          ],
          policies: {
            check_in: '15:00',
            check_out: '11:00',
            cancellation: 'Free cancellation up to 24 hours before check-in'
          }
        },
        {
          _id: '2',
          name: 'Seaside Resort & Spa',
          description: 'Beachfront resort offering relaxation and recreation with direct beach access.',
          location: 'Miami Beach, Florida',
          address: '456 Ocean Drive, Miami Beach, FL 33139',
          star_rating: 4,
          rating: 4.6,
          review_count: 890,
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          amenities: ['WiFi', 'Beach Access', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Water Sports', 'Concierge'],
          room_types: [
            {
              type: 'Ocean View Room',
              description: 'Room with stunning ocean views',
              price_per_night: 289,
              max_occupancy: 2,
              amenities: ['WiFi', 'TV', 'Air Conditioning', 'Balcony', 'Ocean View'],
              available: true
            },
            {
              type: 'Beach Villa',
              description: 'Private villa steps from the beach',
              price_per_night: 549,
              max_occupancy: 6,
              amenities: ['WiFi', 'TV', 'Air Conditioning', 'Private Pool', 'Kitchen', 'Beach Access'],
              available: true
            }
          ],
          policies: {
            check_in: '16:00',
            check_out: '12:00',
            cancellation: 'Free cancellation up to 48 hours before check-in'
          }
        },
        {
          _id: '3',
          name: 'Mountain Lodge Retreat',
          description: 'Cozy mountain lodge perfect for nature lovers and outdoor enthusiasts.',
          location: 'Aspen, Colorado',
          address: '789 Mountain View Road, Aspen, CO 81611',
          star_rating: 3,
          rating: 4.4,
          review_count: 567,
          images: ['/api/placeholder/400/300', '/api/placeholder/400/300'],
          amenities: ['WiFi', 'Fireplace', 'Restaurant', 'Ski Storage', 'Hot Tub', 'Hiking Trails', 'Pet Friendly'],
          room_types: [
            {
              type: 'Cozy Cabin',
              description: 'Rustic cabin with mountain views',
              price_per_night: 159,
              max_occupancy: 4,
              amenities: ['WiFi', 'Fireplace', 'Kitchenette', 'Mountain View'],
              available: true
            },
            {
              type: 'Family Lodge',
              description: 'Spacious lodge perfect for families',
              price_per_night: 299,
              max_occupancy: 8,
              amenities: ['WiFi', 'Fireplace', 'Full Kitchen', 'Hot Tub', 'Game Room'],
              available: true
            }
          ],
          policies: {
            check_in: '15:00',
            check_out: '11:00',
            cancellation: 'Free cancellation up to 72 hours before check-in'
          }
        }
      ];

      setHotels(sampleHotels);
    } catch (error) {
      console.error('Error fetching hotels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleBookHotel = (hotel, roomType = null) => {
    setSelectedHotel(hotel);
    setBookingData({
      check_in_date: filters.check_in_date || '',
      check_out_date: filters.check_out_date || '',
      number_of_rooms: filters.rooms || 1,
      number_of_guests: filters.guests || 1,
      room_type: roomType?.type || hotel.room_types[0]?.type || '',
      special_requests: '',
      guest_names: Array(filters.guests || 1).fill('')
    });
    setShowBookingModal(true);
  };

  const updateGuestNames = (index, name) => {
    setBookingData(prev => ({
      ...prev,
      guest_names: prev.guest_names.map((n, i) => i === index ? name : n)
    }));
  };

  const updateGuestCount = (count) => {
    const names = Array(count).fill('').map((_, i) => 
      bookingData.guest_names[i] || ''
    );
    setBookingData(prev => ({
      ...prev,
      number_of_guests: count,
      guest_names: names
    }));
  };

  const calculateNights = () => {
    if (!bookingData.check_in_date || !bookingData.check_out_date) return 0;
    const checkIn = new Date(bookingData.check_in_date);
    const checkOut = new Date(bookingData.check_out_date);
    const diffTime = Math.abs(checkOut - checkIn);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getSelectedRoomType = () => {
    return selectedHotel?.room_types.find(room => room.type === bookingData.room_type);
  };

  const calculateTotalPrice = () => {
    const roomType = getSelectedRoomType();
    const nights = calculateNights();
    if (!roomType || nights === 0) return 0;
    return roomType.price_per_night * nights * bookingData.number_of_rooms;
  };

  const submitBooking = async () => {
    if (!selectedHotel) return;

    try {
      const roomType = getSelectedRoomType();
      const nights = calculateNights();
      
      const booking = {
        hotel_id: selectedHotel._id,
        room_type: bookingData.room_type,
        check_in_date: bookingData.check_in_date,
        check_out_date: bookingData.check_out_date,
        number_of_rooms: bookingData.number_of_rooms,
        number_of_guests: bookingData.number_of_guests,
        number_of_nights: nights,
        total_amount: calculateTotalPrice(),
        guest_names: bookingData.guest_names.filter(name => name.trim()),
        special_requests: bookingData.special_requests,
        hotel_details: {
          name: selectedHotel.name,
          location: selectedHotel.location,
          room_price: roomType.price_per_night
        }
      };

      const response = await hotelBookingAPI.createBooking(booking);
      
      if (response.success) {
        alert('Hotel booking successful!');
        setShowBookingModal(false);
        navigate('/tourist/dashboard');
      }
    } catch (error) {
      console.error('Error booking hotel:', error);
      alert('Failed to book hotel. Please try again.');
    }
  };

  const filteredHotels = hotels.filter(hotel => {
    if (filters.search_query && !hotel.name.toLowerCase().includes(filters.search_query.toLowerCase()) &&
        !hotel.location.toLowerCase().includes(filters.search_query.toLowerCase())) {
      return false;
    }
    if (filters.location && !hotel.location.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }
    if (filters.star_rating && hotel.star_rating < parseInt(filters.star_rating)) {
      return false;
    }
    return true;
  });

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <StarIcon
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Browse Hotels</h1>
          <p className="text-gray-600 mt-1">Find the perfect place to stay for your trip</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Hotel or location..."
                  value={filters.search_query}
                  onChange={(e) => handleFilterChange('search_query', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Check-in</label>
              <input
                type="date"
                value={filters.check_in_date}
                onChange={(e) => handleFilterChange('check_in_date', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Check-out</label>
              <input
                type="date"
                value={filters.check_out_date}
                onChange={(e) => handleFilterChange('check_out_date', e.target.value)}
                min={filters.check_in_date || new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Guests</label>
              <select
                value={filters.guests}
                onChange={(e) => handleFilterChange('guests', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                {[...Array(8)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1} guest{i > 0 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rooms</label>
              <select
                value={filters.rooms}
                onChange={(e) => handleFilterChange('rooms', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                {[...Array(5)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1} room{i > 0 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Star Rating</label>
              <select
                value={filters.star_rating}
                onChange={(e) => handleFilterChange('star_rating', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Any Rating</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>
          </div>
        </div>

        {/* Hotels Grid */}
        <div className="space-y-8">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
            </div>
          ) : filteredHotels.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BuildingOfficeIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Hotels Found</h3>
              <p className="text-gray-500">Try adjusting your search filters</p>
            </div>
          ) : (
            filteredHotels.map((hotel) => (
              <div key={hotel._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="md:flex">
                  <div className="md:w-1/3">
                    <img
                      src={hotel.images[0]}
                      alt={hotel.name}
                      className="w-full h-64 md:h-full object-cover"
                    />
                  </div>
                  <div className="md:w-2/3 p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">{hotel.name}</h3>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">{renderStars(hotel.star_rating)}</div>
                          <span className="text-sm text-gray-600">
                            {hotel.rating} ({hotel.review_count} reviews)
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 mb-3">
                          <MapPinIcon className="w-4 h-4" />
                          <span>{hotel.location}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-gray-600 mb-4">{hotel.description}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {hotel.amenities.slice(0, 6).map((amenity, index) => (
                        <span key={index} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                          {amenity}
                        </span>
                      ))}
                      {hotel.amenities.length > 6 && (
                        <span className="text-xs text-gray-500">+{hotel.amenities.length - 6} more</span>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900">Available Rooms:</h4>
                      {hotel.room_types.map((room, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <h5 className="font-medium text-gray-900">{room.type}</h5>
                            <p className="text-sm text-gray-600">{room.description}</p>
                            <p className="text-xs text-gray-500">Max {room.max_occupancy} guests</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-orange-600">${room.price_per_night}</p>
                            <p className="text-xs text-gray-500">per night</p>
                            <button
                              onClick={() => handleBookHotel(hotel, room)}
                              disabled={!room.available}
                              className={`mt-2 px-4 py-2 rounded-lg text-sm font-medium ${
                                room.available
                                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              }`}
                            >
                              {room.available ? 'Book Now' : 'Unavailable'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedHotel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedHotel.name}</h2>
                  <p className="text-gray-600">{selectedHotel.location}</p>
                </div>
                <button
                  onClick={() => setShowBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Check-in Date</label>
                    <input
                      type="date"
                      value={bookingData.check_in_date}
                      onChange={(e) => setBookingData(prev => ({...prev, check_in_date: e.target.value}))}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Check-out Date</label>
                    <input
                      type="date"
                      value={bookingData.check_out_date}
                      onChange={(e) => setBookingData(prev => ({...prev, check_out_date: e.target.value}))}
                      min={bookingData.check_in_date || new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
                  <select
                    value={bookingData.room_type}
                    onChange={(e) => setBookingData(prev => ({...prev, room_type: e.target.value}))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    required
                  >
                    {selectedHotel.room_types.filter(room => room.available).map((room, index) => (
                      <option key={index} value={room.type}>
                        {room.type} - ${room.price_per_night}/night
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Number of Rooms</label>
                    <select
                      value={bookingData.number_of_rooms}
                      onChange={(e) => setBookingData(prev => ({...prev, number_of_rooms: parseInt(e.target.value)}))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    >
                      {[...Array(5)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1} room{i > 0 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Number of Guests</label>
                    <select
                      value={bookingData.number_of_guests}
                      onChange={(e) => updateGuestCount(parseInt(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    >
                      {[...Array(8)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1} guest{i > 0 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Guest Names</label>
                  {bookingData.guest_names.map((name, index) => (
                    <input
                      key={index}
                      type="text"
                      placeholder={`Guest ${index + 1} name`}
                      value={name}
                      onChange={(e) => updateGuestNames(index, e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 mb-2"
                      required
                    />
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Special Requests</label>
                  <textarea
                    value={bookingData.special_requests}
                    onChange={(e) => setBookingData(prev => ({...prev, special_requests: e.target.value}))}
                    placeholder="Any special requirements..."
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="border-t pt-4">
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Nights:</span>
                      <span>{calculateNights()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Room Rate:</span>
                      <span>${getSelectedRoomType()?.price_per_night || 0}/night</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Rooms:</span>
                      <span>{bookingData.number_of_rooms}</span>
                    </div>
                    <div className="flex justify-between items-center font-semibold">
                      <span>Total Amount:</span>
                      <span className="text-xl text-orange-600">${calculateTotalPrice().toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowBookingModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitBooking}
                      disabled={!bookingData.check_in_date || !bookingData.check_out_date || calculateNights() === 0}
                      className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Confirm Booking
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelsBrowsePage;