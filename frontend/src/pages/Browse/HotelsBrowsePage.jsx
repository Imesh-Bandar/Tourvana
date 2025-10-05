import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  MapPinIcon,
  UserGroupIcon,
  HomeIcon
} from '@heroicons/react/24/outline';

const HotelsBrowsePage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    priceRange: '',
    rating: '',
    amenities: []
  });

  const amenitiesList = [
    'WiFi', 'Parking', 'Pool', 'Gym', 'Restaurant',
    'Air Conditioning', 'TV', 'Breakfast', 'Spa'
  ];

  // Price ranges
  const priceRanges = [
    { label: 'Any Price', value: '' },
    { label: 'Economy ($0-$50)', value: '0-50' },
    { label: 'Standard ($50-$100)', value: '50-100' },
    { label: 'Comfort ($100-$200)', value: '100-200' },
    { label: 'Luxury ($200+)', value: '200-999999' }
  ];

  useEffect(() => {
    fetchHotels();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [hotels, searchQuery, filters]);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      // Use the correct public hotels endpoint
      const response = await api.get('/public/hotels', {
        params: { page: 1, limit: 50 }
      });

      if (response.success) {
        console.log('Hotels data:', response.data);
        setHotels(response.data || []);
      } else {
        console.error('Failed to fetch hotels:', response.message);
        toast.error('Failed to load hotels');
        setHotels([]);
      }
    } catch (error) {
      console.error('Error fetching hotels:', error);
      toast.error('Error loading hotels');
      setHotels([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...hotels];

    // Search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(hotel =>
        hotel.name?.toLowerCase().includes(query) ||
        hotel.hotel_name?.toLowerCase().includes(query) ||
        hotel.location?.toLowerCase().includes(query)
      );
    }

    // Location filter
    if (filters.location) {
      filtered = filtered.filter(hotel =>
        hotel.location?.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Price range filter
    if (filters.priceRange) {
      const [min, max] = filters.priceRange.split('-').map(Number);
      filtered = filtered.filter(hotel =>
        (hotel.price_min >= min && hotel.price_min <= max) ||
        (hotel.price_max >= min && hotel.price_max <= max)
      );
    }

    // Rating filter
    if (filters.rating) {
      const minRating = Number(filters.rating);
      filtered = filtered.filter(hotel =>
        hotel.average_rating >= minRating
      );
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      filtered = filtered.filter(hotel => {
        if (!hotel.amenities) return false;
        return filters.amenities.every(amenity =>
          hotel.amenities.includes(amenity)
        );
      });
    }

    setFilteredHotels(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleAmenityToggle = (amenity) => {
    setFilters(prev => {
      const currentAmenities = [...prev.amenities];

      if (currentAmenities.includes(amenity)) {
        return {
          ...prev,
          amenities: currentAmenities.filter(a => a !== amenity)
        };
      } else {
        return {
          ...prev,
          amenities: [...currentAmenities, amenity]
        };
      }
    });
  };

  const handleReset = () => {
    setSearchQuery('');
    setFilters({
      location: '',
      priceRange: '',
      rating: '',
      amenities: []
    });
  };

  const viewHotelDetails = (hotelId) => {
    navigate(`/hotel/${hotelId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Find Your Perfect Stay</h1>
            <p className="text-xl opacity-90 mb-6">
              Discover amazing hotels and accommodations for your next trip
            </p>

            <div className="max-w-3xl mx-auto mt-6">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search hotels by name or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-full shadow-md focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800"
                />
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full"
                >
                  <FunnelIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Filters</h2>
              <button
                onClick={handleReset}
                className="text-blue-500 hover:text-blue-700 text-sm"
              >
                Reset All
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Location filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="City or area"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Price range filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                <select
                  value={filters.priceRange}
                  onChange={(e) => handleFilterChange('priceRange', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {priceRanges.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rating filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Rating</label>
                <select
                  value={filters.rating}
                  onChange={(e) => handleFilterChange('rating', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Any Rating</option>
                  <option value="3">3+ Stars</option>
                  <option value="3.5">3.5+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                </select>
              </div>
            </div>

            {/* Amenities filter */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {amenitiesList.map((amenity) => (
                  <button
                    key={amenity}
                    onClick={() => handleAmenityToggle(amenity)}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${filters.amenities.includes(amenity)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                  >
                    {amenity}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results count */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            {loading ? 'Loading hotels...' : `${filteredHotels.length} hotels found`}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => handleFilterChange('sortBy', 'price_asc')}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Price: Low to High
            </button>
            <button
              onClick={() => handleFilterChange('sortBy', 'price_desc')}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Price: High to Low
            </button>
            <button
              onClick={() => handleFilterChange('sortBy', 'rating_desc')}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Top Rated
            </button>
          </div>
        </div>

        {/* Hotels Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">No hotels found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or filters</p>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => (
              <div
                key={hotel._id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => viewHotelDetails(hotel._id)}
              >
                <div className="h-48 bg-gray-200 relative">
                  {hotel.profile_picture ? (
                    <img
                      src={hotel.profile_picture}
                      alt={hotel.hotel_name || hotel.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://via.placeholder.com/300x150?text=Hotel+Image';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100">
                      <HomeIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}

                  {hotel.average_rating && (
                    <div className="absolute top-3 right-3 bg-white bg-opacity-90 px-2 py-1 rounded-lg flex items-center">
                      <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm font-semibold ml-1">{Number(hotel.average_rating).toFixed(1)}</span>
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-lg mb-1">{hotel.hotel_name || hotel.name}</h3>

                  <div className="flex items-center mb-2 text-gray-600">
                    <MapPinIcon className="w-4 h-4 mr-1" />
                    <span className="text-sm">{hotel.location || 'Location not specified'}</span>
                  </div>

                  <div className="flex items-center mb-3 text-gray-600">
                    <UserGroupIcon className="w-4 h-4 mr-1" />
                    <span className="text-sm">{hotel.total_rooms || hotel.rooms_count || '?'} rooms available</span>
                  </div>

                  {/* Amenities */}
                  {hotel.amenities && hotel.amenities.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {hotel.amenities.slice(0, 3).map((amenity, i) => (
                          <span key={i} className="px-2 py-1 bg-gray-100 text-xs rounded-full text-gray-700">
                            {amenity}
                          </span>
                        ))}
                        {hotel.amenities.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-xs rounded-full text-gray-700">
                            +{hotel.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Price */}
                  <div className="flex justify-between items-center">
                    <div>
                      {(hotel.price_min !== undefined && hotel.price_min !== null) ? (
                        <>
                          <span className="font-bold text-xl text-blue-600">
                            ${hotel.price_min}
                          </span>
                          <span className="text-gray-500 text-sm ml-1">/ night</span>
                        </>
                      ) : (
                        <span className="text-gray-500">Price not available</span>
                      )}
                    </div>
                    <button
                      className="px-3 py-1 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        viewHotelDetails(hotel._id);
                      }}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelsBrowsePage;
                        )}
                      </div >
                    )}
                  </div >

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
                </div >
              </div >
            ))}
          </div >
        )}

{
  !loading && filteredRooms.length === 0 && (
    <div className="text-center py-12">
      <p className="text-gray-500 text-lg">No rooms found</p>
      <p className="text-gray-400 text-sm mt-2">Try adjusting your filters</p>
    </div>
  )
}
      </div >

  {/* Booking Modal */ }
{
  showBookingModal && selectedRoom && (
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
  )
}
    </div >
  );
};

export default HotelsBrowsePage;
