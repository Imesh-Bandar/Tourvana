import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import StartChatButton from '../../components/Chat/StartChatButton';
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
      const response = await api.get('/public/hotels', { auth: false });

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
      <div className="py-12"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1472224371017-08207f84aaae?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')`,
          backgroundPosition: 'center',
          backgroundSize: 'cover',
          color: 'white',
          fontFamily: 'revert-layer'
        }}>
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

                    {/* Chat with Hotel Manager Button */}
                    {user && (user.primary_role === 'tourist' || user.role === 'tourist') && (
                      <div className="mt-2" onClick={(e) => e.stopPropagation()}>
                        <StartChatButton
                          providerId={hotel._id}
                          providerName={hotel.hotel_name || hotel.name || 'Hotel'}
                          variant="outline"
                          className="w-full text-xs"
                        />
                      </div>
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
