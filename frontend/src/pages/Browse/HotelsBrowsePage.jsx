/**
 * Hotels Browse Page Component
 * 
 * This component provides a comprehensive interface for users to:
 * - Browse and search for hotels
 * - Filter hotels by location, price, rating, and amenities
 * - View hotel details with enhanced card UI
 * - Book hotels (for tourists only)
 */

// ===============================
// IMPORTS SECTION
// ===============================

// React Core Imports
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// Context and Authentication
import { AuthContext } from '../../context/AuthContext';

// API Services
import api from '../../services/api';

// UI Notifications
import { toast } from 'react-hot-toast';

// Heroicons for UI Icons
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredHotels.map((hotel) => (
              <div
                key={hotel._id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100"
                onClick={() => viewHotelDetails(hotel._id)}
              >
                {/* Hotel Image with Gradient Overlay */}
                <div className="h-56 bg-gradient-to-br from-blue-400 to-purple-500 relative">
                  <img
                    src={hotel.profile_picture || hotel.image_url || `https://source.unsplash.com/400x300/?hotel,${hotel.hotel_name || hotel.name}`}
                    alt={hotel.hotel_name || hotel.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=400&h=300&fit=crop';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                  
                  {/* Rating Badge */}
                  {hotel.average_rating && (
                    <div className="absolute top-4 right-4">
                      <div className="bg-white/95 backdrop-blur-sm px-3 py-2 rounded-full flex items-center shadow-lg">
                        <StarIcon className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm font-bold ml-1 text-gray-800">
                          {Number(hotel.average_rating).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Price Badge */}
                  {(hotel.price_min !== undefined && hotel.price_min !== null) && (
                    <div className="absolute bottom-4 left-4">
                      <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                        <span className="font-bold text-lg text-blue-600">
                          ${hotel.price_min}
                        </span>
                        <span className="text-gray-600 text-sm ml-1">/ night</span>
                      </div>
                    </div>
                  )}

                  {/* Hotel Type Badge */}
                  <div className="absolute top-4 left-4">
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                      {hotel.hotel_type || 'Hotel'}
                    </div>
                  </div>
                </div>

                {/* Hotel Content */}
                <div className="p-5">
                  {/* Hotel Name */}
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 min-h-[3.5rem]">
                    {hotel.hotel_name || hotel.name || 'Hotel Name'}
                  </h3>

                  {/* Location */}
                  <div className="flex items-start gap-2 text-sm text-gray-600 mb-3">
                    <MapPinIcon className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-500" />
                    <span className="line-clamp-2">{hotel.location || 'Location TBA'}</span>
                  </div>

                  {/* Rooms Available */}
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <UserGroupIcon className="w-4 h-4 text-green-500" />
                    <span className="font-medium">
                      {hotel.total_rooms || hotel.rooms_count || '0'} rooms
                    </span>
                    {hotel.available_rooms !== undefined && (
                      <>
                        <span className="text-gray-400">•</span>
                        <span className="text-green-600 font-medium">
                          {hotel.available_rooms} available
                        </span>
                      </>
                    )}
                  </div>

                  {/* Amenities */}
                  {hotel.amenities && hotel.amenities.length > 0 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-1">
                        {hotel.amenities.slice(0, 3).map((amenity, i) => (
                          <span key={i} className="px-2 py-1 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 text-xs rounded-full text-blue-700 font-medium">
                            {amenity}
                          </span>
                        ))}
                        {hotel.amenities.length > 3 && (
                          <span className="px-2 py-1 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-300 text-xs rounded-full text-gray-700 font-medium">
                            +{hotel.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Description if available */}
                  {hotel.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {hotel.description}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    {user && user.role === 'tourist' ? (
                      <>
                        <button
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200 text-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/booking/hotel/${hotel._id}`);
                          }}
                        >
                          Book Now
                        </button>
                        <button
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200 text-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            viewHotelDetails(hotel._id);
                          }}
                        >
                          Details
                        </button>
                      </>
                    ) : (
                      <button
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 transition-all duration-200 text-sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          viewHotelDetails(hotel._id);
                        }}
                      >
                        View Details
                      </button>
                    )}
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
 