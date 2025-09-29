import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import searchService from '../../../services/searchService';
import { 
  MagnifyingGlassIcon,
  MapPinIcon,
  CalendarDaysIcon,
  FunnelIcon,
  XMarkIcon,
  HeartIcon,
  StarIcon,
  ClockIcon,
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

const TouristSearchPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('food');
  const [searchResults, setSearchResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});
  const [searchFilters, setSearchFilters] = useState({});
  const [showFilters, setShowFilters] = useState(false);

  const tabs = [
    { id: 'food', label: 'Food', icon: '🍽️' },
    { id: 'events', label: 'Events', icon: '🎉' },
    { id: 'hotels', label: 'Hotels', icon: '🏨' },
    { id: 'tour-guides', label: 'Tour Guides', icon: '🗺️' }
  ];

  useEffect(() => {
    loadSearchFilters();
  }, [activeTab]);

  const loadSearchFilters = async () => {
    try {
      const response = await searchService.getSearchFilters(activeTab);
      setSearchFilters(response.data);
    } catch (error) {
      console.error('Error loading search filters:', error);
    }
  };

  const handleSearch = async (searchParams = {}) => {
    try {
      setLoading(true);
      let response;
      
      switch (activeTab) {
        case 'food':
          response = await searchService.searchFoodProviders(searchParams);
          break;
        case 'events':
          response = await searchService.searchEvents(searchParams);
          break;
        case 'hotels':
          response = await searchService.searchHotels(searchParams);
          break;
        case 'tour-guides':
          response = await searchService.searchTourGuides(searchParams);
          break;
        default:
          return;
      }
      
      setSearchResults(response.data);
    } catch (error) {
      console.error('Error searching:', error);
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

  const applyFilters = () => {
    handleSearch(filters);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({});
    handleSearch({});
  };

  const renderSearchResults = () => {
    const results = searchResults[activeTab === 'tour-guides' ? 'tour_guides' : 
                  activeTab === 'food' ? 'providers' : 
                  activeTab === 'events' ? 'events' : 'hotels'] || [];

    if (loading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
              <div className="h-48 bg-gray-200 rounded-xl mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      );
    }

    if (results.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or filters</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {results.map((item, index) => (
          <div key={index} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden">
            <div className="h-48 bg-gradient-to-br from-blue-400 to-purple-500 relative">
              {item.profile_picture && (
                <img 
                  src={item.profile_picture} 
                  alt={item.name || item.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute top-4 right-4">
                <button className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors">
                  <HeartIcon className="h-5 w-5 text-white" />
                </button>
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center space-x-2">
                  <div className="flex items-center">
                    <StarSolidIcon className="h-4 w-4 text-yellow-400" />
                    <span className="text-white text-sm font-medium ml-1">4.8</span>
                  </div>
                  <span className="text-white/80 text-sm">(24 reviews)</span>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {item.name || item.title || item.hotel_name}
              </h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                {item.description || item.bio || 'No description available'}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-500">
                  <MapPinIcon className="h-4 w-4 mr-1" />
                  <span>Location</span>
                </div>
                <div className="flex items-center text-lg font-bold text-gray-900">
                  <CurrencyDollarIcon className="h-5 w-5 mr-1" />
                  <span>{item.price || item.hourly_rate || 'Contact for price'}</span>
                </div>
              </div>
              
              <button className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderFilters = () => {
    if (!showFilters) return null;

    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <button
            onClick={() => setShowFilters(false)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Location Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input
              type="text"
              placeholder="Enter location"
              value={filters.location || ''}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={filters.date || ''}
              onChange={(e) => handleFilterChange('date', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
            <div className="flex space-x-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.min_price || ''}
                onChange={(e) => handleFilterChange('min_price', e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.max_price || ''}
                onChange={(e) => handleFilterChange('max_price', e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Dynamic filters based on active tab */}
          {activeTab === 'food' && searchFilters.cuisine_types && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type</label>
              <select
                value={filters.cuisine_type || ''}
                onChange={(e) => handleFilterChange('cuisine_type', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Cuisines</option>
                {searchFilters.cuisine_types.map((cuisine, index) => (
                  <option key={index} value={cuisine}>{cuisine}</option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'events' && searchFilters.categories && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {searchFilters.categories.map((category, index) => (
                  <option key={index} value={category}>{category}</option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'hotels' && searchFilters.room_types && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room Type</label>
              <select
                value={filters.room_type || ''}
                onChange={(e) => handleFilterChange('room_type', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Room Types</option>
                {searchFilters.room_types.map((type, index) => (
                  <option key={index} value={type}>{type}</option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'tour-guides' && searchFilters.languages && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Languages</label>
              <select
                value={filters.languages || ''}
                onChange={(e) => handleFilterChange('languages', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Languages</option>
                {searchFilters.languages.map((lang, index) => (
                  <option key={index} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-4 mt-6">
          <button
            onClick={clearFilters}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Clear Filters
          </button>
          <button
            onClick={applyFilters}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
          >
            Apply Filters
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-4">
            Discover Amazing Experiences
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find the best food, events, hotels, and tour guides in your destination
          </p>
        </div>

        {/* Search Bar */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-6 mb-8 border border-white/20">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for food, events, hotels, or tour guides..."
                value={filters.search_term || ''}
                onChange={(e) => handleFilterChange('search_term', e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(filters)}
              />
            </div>
            <button
              onClick={() => handleSearch(filters)}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Search
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center space-x-2"
            >
              <FunnelIcon className="h-5 w-5" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl mb-8 border border-white/20">
          <div className="flex space-x-1 p-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  handleSearch({});
                }}
                className={`flex-1 flex items-center justify-center space-x-3 py-4 px-6 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        {renderFilters()}

        {/* Search Results */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {activeTab === 'food' ? 'Food Providers' :
               activeTab === 'events' ? 'Events' :
               activeTab === 'hotels' ? 'Hotels' : 'Tour Guides'}
            </h2>
            <div className="text-sm text-gray-500">
              {searchResults.pagination?.total_count || 0} results found
            </div>
          </div>
          {renderSearchResults()}
        </div>
      </div>
    </div>
  );
};

export default TouristSearchPage;