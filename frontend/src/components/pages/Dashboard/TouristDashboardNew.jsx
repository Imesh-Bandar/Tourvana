import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useParams } from 'react-router-dom';
import touristService from '../../../services/touristService';
import adminService from '../../../services/adminService';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  StarIcon,
  HeartIcon,
  ClockIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  TruckIcon,
  MusicalNoteIcon,
  FunnelIcon,
  XMarkIcon,
  PlusIcon,
  MinusIcon,
  ShoppingCartIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

function TouristDashboardNew() {
  const { user, isAdmin } = useAuth();
  const { userId } = useParams();
  const [activeTab, setActiveTab] = useState('search');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touristUser, setTouristUser] = useState(null);
  const [isViewingAsTourist, setIsViewingAsTourist] = useState(false);

  // Search state
  const [searchFilters, setSearchFilters] = useState({
    type: 'all',
    location: '',
    date: '',
    startDate: '',
    endDate: '',
    priceRange: '',
    cuisine: '',
    eventCategory: '',
    hotelFacilities: ''
  });

  const [searchResults, setSearchResults] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);

  useEffect(() => {
    // Check if admin is viewing a specific tourist's dashboard
    if (userId && isAdmin()) {
      setIsViewingAsTourist(true);
      loadTouristData();
    } else {
      setIsViewingAsTourist(false);
      setTouristUser(user);
    }
  }, [userId, user, isAdmin]);

  useEffect(() => {
    if (activeTab === 'bookings') {
      loadBookings();
    }
  }, [activeTab, touristUser]);

  const loadTouristData = async () => {
    try {
      setLoading(true);
      const response = await adminService.getUserDetails(userId);
      setTouristUser(response.data);
    } catch (error) {
      console.error('Error loading tourist data:', error);
      setError('Failed to load tourist data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError('');
      
      const filters = { ...searchFilters };
      // Clean up empty filters
      Object.keys(filters).forEach(key => {
        if (!filters[key]) delete filters[key];
      });

      const response = await touristService.searchProviders(filters);
      setSearchResults(response);
    } catch (error) {
      console.error('Search error:', error);
      setError('Failed to search providers. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      setLoading(true);
      let response;
      
      if (isViewingAsTourist && touristUser?._id) {
        // Use admin service to fetch bookings for specific user
        response = await adminService.getUserBookings(touristUser._id);
      } else {
        // Use tourist service for regular user bookings
        response = await touristService.getUserBookings();
      }
      
      setBookings(response.data);
    } catch (error) {
      console.error('Load bookings error:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleBookProvider = async (provider, type) => {
    setSelectedProvider({ ...provider, type });
    setShowBookingModal(true);
  };

  const toggleFavorite = (providerId) => {
    setFavorites(prev => 
      prev.includes(providerId) 
        ? prev.filter(id => id !== providerId)
        : [...prev, providerId]
    );
  };

  const tabs = [
    { id: 'search', label: 'Search & Book', icon: MagnifyingGlassIcon },
    { id: 'bookings', label: 'My Bookings', icon: ClockIcon },
    { id: 'favorites', label: 'Favorites', icon: HeartIcon }
  ];

  const providerTypes = [
    { value: 'all', label: 'All Services', icon: '🏖️' },
    { value: 'food_provider', label: 'Food & Dining', icon: '🍽️' },
    { value: 'event_manager', label: 'Events', icon: '🎉' },
    { value: 'hotel_manager', label: 'Hotels', icon: '🏨' },
    { value: 'tour_guide', label: 'Tour Guides', icon: '🗺️' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center justify-between">
            <div>
              {isViewingAsTourist ? (
                <>
                  <h1 className="text-3xl font-bold text-white">
                    {touristUser?.name}'s Dashboard 🌴
                  </h1>
                  <p className="text-blue-100 mt-2">Viewing as Admin - Tourist Activity Overview</p>
                </>
              ) : (
                <>
                  <h1 className="text-3xl font-bold text-white">
                    Welcome back, {user?.name}! 🌴
                  </h1>
                  <p className="text-blue-100 mt-2">Ready for your next adventure?</p>
                </>
              )}
            </div>
            <div className="hidden md:flex items-center space-x-6 text-white">
              <div className="text-center">
                <div className="text-2xl font-bold">12</div>
                <div className="text-sm text-blue-100">Trips</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">8</div>
                <div className="text-sm text-blue-100">Favorites</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">4.9</div>
                <div className="text-sm text-blue-100">Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Notice */}
        {isViewingAsTourist && (
          <div className="bg-purple-50 border border-purple-200 text-purple-700 px-4 py-3 rounded-xl mb-6 flex items-center">
            <div className="flex-1">
              <div className="font-medium">Admin View Mode</div>
              <div className="text-sm">You are viewing {touristUser?.name}'s dashboard. Booking functionality is disabled in this mode.</div>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center">
            <XMarkIcon className="w-5 h-5 mr-3 flex-shrink-0" />
            <div className="flex-1">{error}</div>
            <button
              onClick={() => setError('')}
              className="text-red-400 hover:text-red-600 ml-3"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white shadow-sm rounded-xl mb-8 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'search' && (
            <SearchTab
              searchFilters={searchFilters}
              setSearchFilters={setSearchFilters}
              searchResults={searchResults}
              loading={loading}
              onSearch={handleSearch}
              onBook={handleBookProvider}
              onToggleFavorite={toggleFavorite}
              favorites={favorites}
              providerTypes={providerTypes}
              isViewingAsTourist={isViewingAsTourist}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsTab
              bookings={bookings}
              loading={loading}
              onCancelBooking={(type, id) => console.log('Cancel booking:', type, id)}
            />
          )}

          {activeTab === 'favorites' && (
            <FavoritesTab
              favorites={favorites}
              onRemoveFavorite={toggleFavorite}
            />
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedProvider && (
        <BookingModal
          provider={selectedProvider}
          onClose={() => setShowBookingModal(false)}
          onConfirm={(bookingData) => {
            console.log('Booking confirmed:', bookingData);
            setShowBookingModal(false);
          }}
        />
      )}
    </div>
  );
}

// Search Tab Component
function SearchTab({ searchFilters, setSearchFilters, searchResults, loading, onSearch, onBook, onToggleFavorite, favorites, providerTypes, isViewingAsTourist }) {
  return (
    <div className="space-y-6">
      {/* Search Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Find Your Perfect Experience</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Service Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Type</label>
            <select
              value={searchFilters.type}
              onChange={(e) => setSearchFilters({ ...searchFilters, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {providerTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.icon} {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <div className="relative">
              <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Enter location"
                value={searchFilters.location}
                onChange={(e) => setSearchFilters({ ...searchFilters, location: e.target.value })}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={searchFilters.date}
                onChange={(e) => setSearchFilters({ ...searchFilters, date: e.target.value })}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <select
              value={searchFilters.priceRange}
              onChange={(e) => setSearchFilters({ ...searchFilters, priceRange: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Any Price</option>
              <option value="0-50">$0 - $50</option>
              <option value="50-100">$50 - $100</option>
              <option value="100-200">$100 - $200</option>
              <option value="200-500">$200 - $500</option>
              <option value="500-">$500+</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {searchFilters.type === 'food_provider' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type</label>
              <input
                type="text"
                placeholder="e.g., Italian, Asian, Local"
                value={searchFilters.cuisine}
                onChange={(e) => setSearchFilters({ ...searchFilters, cuisine: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}

          {searchFilters.type === 'event_manager' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Event Category</label>
              <select
                value={searchFilters.eventCategory}
                onChange={(e) => setSearchFilters({ ...searchFilters, eventCategory: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Categories</option>
                <option value="concert">Concerts</option>
                <option value="festival">Festivals</option>
                <option value="workshop">Workshops</option>
                <option value="tour">Tours</option>
              </select>
            </div>
          )}

          {searchFilters.type === 'hotel_manager' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Facilities</label>
              <input
                type="text"
                placeholder="e.g., WiFi, Pool, Spa"
                value={searchFilters.hotelFacilities}
                onChange={(e) => setSearchFilters({ ...searchFilters, hotelFacilities: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}
        </div>

        {/* Search Button */}
        <div className="flex justify-center">
          <button
            onClick={onSearch}
            disabled={loading}
            className="bg-gradient-to-r from-blue-600 to-purple-700 text-white px-8 py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <MagnifyingGlassIcon className="w-5 h-5" />
                <span>Search Experiences</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Search Results */}
      {searchResults && (
        <SearchResults
          results={searchResults}
          onBook={onBook}
          onToggleFavorite={onToggleFavorite}
          favorites={favorites}
          isViewingAsTourist={isViewingAsTourist}
        />
      )}
    </div>
  );
}

// Search Results Component
function SearchResults({ results, onBook, onToggleFavorite, favorites, isViewingAsTourist }) {
  const renderProviderCard = (provider, type) => (
    <div key={provider._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="relative">
        {provider.profile_picture && (
          <img
            src={provider.profile_picture}
            alt={provider.name}
            className="w-full h-48 object-cover"
          />
        )}
        <button
          onClick={() => onToggleFavorite(provider._id)}
          className="absolute top-4 right-4 p-2 bg-white/80 rounded-full hover:bg-white"
        >
          {favorites.includes(provider._id) ? (
            <HeartSolidIcon className="w-5 h-5 text-red-500" />
          ) : (
            <HeartIcon className="w-5 h-5 text-gray-600" />
          )}
        </button>
      </div>

      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900">{provider.name}</h3>
          <div className="flex items-center space-x-1">
            <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-600">4.8</span>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4">{provider.email}</p>

        {/* Type-specific info */}
        {type === 'food_provider' && provider.roles?.food_provider && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2 mb-2">
              {provider.roles.food_provider.cuisine_type?.map((cuisine, index) => (
                <span key={index} className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                  {cuisine}
                </span>
              ))}
            </div>
            {provider.averagePrice && (
              <p className="text-sm text-gray-600">Avg. Price: ${provider.averagePrice}</p>
            )}
          </div>
        )}

        {type === 'tour_guide' && provider.roles?.tour_guide && (
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-1">
              Experience: {provider.roles.tour_guide.experience_level}
            </p>
            <p className="text-sm text-gray-600">
              Rate: ${provider.roles.tour_guide.hourly_rate}/hour
            </p>
          </div>
        )}

        <button
          onClick={() => onBook(provider, type)}
          disabled={isViewingAsTourist}
          className={`w-full py-2 px-4 rounded-lg transition-colors ${
            isViewingAsTourist 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {isViewingAsTourist ? 'Booking Disabled (Admin View)' : 'Book Now'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {results.type === 'all' ? (
        // Show all provider types
        <>
          {results.foodProviders?.data?.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">🍽️ Food & Dining</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.foodProviders.data.map(provider => renderProviderCard(provider, 'food_provider'))}
              </div>
            </div>
          )}

          {results.eventManagers?.data?.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">🎉 Events</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.eventManagers.data.map(manager => renderProviderCard(manager, 'event_manager'))}
              </div>
            </div>
          )}

          {results.hotelManagers?.data?.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">🏨 Hotels</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.hotelManagers.data.map(manager => renderProviderCard(manager, 'hotel_manager'))}
              </div>
            </div>
          )}

          {results.tourGuides?.data?.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">🗺️ Tour Guides</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.tourGuides.data.map(guide => renderProviderCard(guide, 'tour_guide'))}
              </div>
            </div>
          )}
        </>
      ) : (
        // Show specific provider type
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Search Results ({results.count} found)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.data?.map(provider => renderProviderCard(provider, results.type))}
          </div>
        </div>
      )}

      {/* No results */}
      {((results.type === 'all' && results.totalResults === 0) || 
        (results.type !== 'all' && results.count === 0)) && (
        <div className="text-center py-12">
          <MagnifyingGlassIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-600">Try adjusting your search filters or location.</p>
        </div>
      )}
    </div>
  );
}

// Bookings Tab Component (simplified)
function BookingsTab({ bookings, loading, onCancelBooking }) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Bookings</h3>
        
        {bookings && (Object.keys(bookings).length > 0) ? (
          <div className="space-y-6">
            {/* Food Orders */}
            {bookings.foodOrders?.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">🍽️ Food Orders</h4>
                <div className="space-y-3">
                  {bookings.foodOrders.map(order => (
                    <div key={order._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{order.provider_id?.name}</p>
                          <p className="text-sm text-gray-600">${order.total_amount}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(order.order_date).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Similar sections for other booking types */}
          </div>
        ) : (
          <div className="text-center py-8">
            <ClockIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-600">Start exploring and book your first experience!</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Favorites Tab Component (simplified)
function FavoritesTab({ favorites, onRemoveFavorite }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Favorites</h3>
      
      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Render favorite providers */}
        </div>
      ) : (
        <div className="text-center py-8">
          <HeartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
          <p className="text-gray-600">Heart the providers you love to save them here!</p>
        </div>
      )}
    </div>
  );
}

// Booking Modal Component
function BookingModal({ provider, onClose, onConfirm }) {
  const [bookingData, setBookingData] = useState({
    date: '',
    time: '',
    guests: 1,
    specialRequests: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm(bookingData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-xl bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Book {provider.name}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  required
                  value={bookingData.date}
                  onChange={(e) => setBookingData({ ...bookingData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                <input
                  type="time"
                  required
                  value={bookingData.time}
                  onChange={(e) => setBookingData({ ...bookingData, time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Number of Guests</label>
              <input
                type="number"
                min="1"
                required
                value={bookingData.guests}
                onChange={(e) => setBookingData({ ...bookingData, guests: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Special Requests</label>
              <textarea
                rows={3}
                value={bookingData.specialRequests}
                onChange={(e) => setBookingData({ ...bookingData, specialRequests: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any special requirements or requests..."
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Confirm Booking
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TouristDashboardNew;