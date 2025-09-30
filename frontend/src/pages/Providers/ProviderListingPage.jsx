import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  MapPinIcon, 
  FunnelIcon,
  AdjustmentsHorizontalIcon,
  StarIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import ProviderCard from '../../components/Cards/ProviderCard';
import Pagination from '../../components/common/Pagination';
import { useAPI } from '../../hooks/useAPI';

const ProviderListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    providers,
    searchLoading,
    searchError,
    searchPagination,
    searchProviders,
    clearError
  } = useAPI();

  // Get initial filters from URL params
  const getInitialFilters = () => ({
    provider_type: searchParams.get('category') || searchParams.get('provider_type') || 'all',
    location: searchParams.get('location') || '',
    search_query: searchParams.get('search') || '',
    min_rating: parseFloat(searchParams.get('min_rating')) || 0,
    max_rating: parseFloat(searchParams.get('max_rating')) || 5,
    price_range: searchParams.get('price_range') || '',
    sort_by: searchParams.get('sort_by') || 'created_at',
    sort_order: searchParams.get('sort_order') || 'desc'
  });

  const [filters, setFilters] = useState(getInitialFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [locations] = useState([
    'Colombo', 'Kandy', 'Galle', 'Jaffna', 'Negombo', 
    'Ella', 'Nuwara Eliya', 'Anuradhapura', 'Polonnaruwa', 'Sigiriya'
  ]);

  const categoryOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'food_provider', label: 'Food & Dining' },
    { value: 'tour_guide', label: 'Tours & Guides' },
    { value: 'event_manager', label: 'Events' },
    { value: 'hotel_manager', label: 'Hotels' }
  ];

  const priceRangeOptions = [
    { value: '', label: 'Any Price' },
    { value: 'low', label: '$ - Budget Friendly' },
    { value: 'medium', label: '$$ - Mid Range' },
    { value: 'high', label: '$$$ - Premium' }
  ];

  const sortOptions = [
    { value: 'created_at|desc', label: 'Newest First' },
    { value: 'created_at|asc', label: 'Oldest First' },
    { value: 'rating|desc', label: 'Highest Rated' },
    { value: 'rating|asc', label: 'Lowest Rated' },
    { value: 'name|asc', label: 'Name A-Z' },
    { value: 'name|desc', label: 'Name Z-A' }
  ];

  // Update URL when filters change
  const updateURL = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== 'all' && value !== '') {
        params.set(key, value);
      }
    });
    setSearchParams(params);
  };

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  // Handle search
  const handleSearch = (searchQuery) => {
    const newFilters = { ...filters, search_query: searchQuery };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  // Handle sort change
  const handleSortChange = (sortValue) => {
    const [sort_by, sort_order] = sortValue.split('|');
    const newFilters = { ...filters, sort_by, sort_order };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  // Handle rating filter
  const handleRatingFilter = (rating) => {
    const newFilters = { ...filters, min_rating: rating };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  // Handle provider click
  const handleProviderClick = (provider) => {
    navigate(`/providers/${provider.id}`);
  };

  // Handle page change
  const handlePageChange = (page) => {
    searchProviders(filters, page);
  };

  // Clear all filters
  const clearAllFilters = () => {
    const clearedFilters = {
      provider_type: 'all',
      location: '',
      search_query: '',
      min_rating: 0,
      max_rating: 5,
      price_range: '',
      sort_by: 'created_at',
      sort_order: 'desc'
    };
    setFilters(clearedFilters);
    setSearchParams(new URLSearchParams());
  };

  // Fetch providers when filters change
  useEffect(() => {
    searchProviders(filters, 1);
  }, [filters]);

  // Update filters when URL changes
  useEffect(() => {
    setFilters(getInitialFilters());
  }, [searchParams]);

  const renderRatingStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          onClick={() => handleRatingFilter(i)}
          className={`${
            i <= filters.min_rating 
              ? 'text-yellow-400' 
              : 'text-gray-300 hover:text-yellow-400'
          } transition-colors`}
        >
          {i <= filters.min_rating ? (
            <StarIconSolid className="w-5 h-5" />
          ) : (
            <StarIcon className="w-5 h-5" />
          )}
        </button>
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {filters.provider_type === 'all' 
                  ? 'All Providers' 
                  : categoryOptions.find(cat => cat.value === filters.provider_type)?.label || 'Providers'}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {searchPagination.totalCount} providers found
                {filters.location && ` in ${filters.location}`}
                {filters.search_query && ` for "${filters.search_query}"`}
              </p>
            </div>

            {/* Search Bar */}
            <div className="mt-4 lg:mt-0 flex-1 max-w-lg lg:ml-8">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search providers..."
                  value={filters.search_query}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-orange-600 hover:text-orange-700"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.provider_type}
                    onChange={(e) => handleFilterChange('provider_type', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Location Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <select
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <div className="flex items-center space-x-1">
                    {renderRatingStars(filters.min_rating)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {filters.min_rating > 0 ? `${filters.min_rating}+ stars` : 'Any rating'}
                  </p>
                </div>

                {/* Price Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <select
                    value={filters.price_range}
                    onChange={(e) => handleFilterChange('price_range', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {priceRangeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="mt-6 lg:mt-0 lg:col-span-3">
            {/* Sort and View Options */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <FunnelIcon className="w-4 h-4 mr-2" />
                  Filters
                </button>
              </div>

              <div className="mt-4 sm:mt-0 flex items-center space-x-4">
                <div className="flex items-center">
                  <label className="text-sm text-gray-700 mr-2">Sort by:</label>
                  <select
                    value={`${filters.sort_by}|${filters.sort_order}`}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Error Display */}
            {searchError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <div className="text-red-600 text-sm">
                    Error: {searchError}
                  </div>
                  <button
                    onClick={() => clearError('search')}
                    className="ml-auto text-red-600 hover:text-red-800"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {searchLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(9)].map((_, index) => (
                  <div key={index} className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : providers.length > 0 ? (
              <>
                {/* Providers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                  {providers.map((provider) => (
                    <ProviderCard
                      key={provider.id}
                      provider={provider}
                      onClick={handleProviderClick}
                      showDetails={true}
                    />
                  ))}
                </div>

                {/* Pagination */}
                <Pagination
                  currentPage={searchPagination.currentPage}
                  totalPages={searchPagination.totalPages}
                  totalCount={searchPagination.totalCount}
                  pageSize={searchPagination.pageSize}
                  onPageChange={handlePageChange}
                />
              </>
            ) : (
              /* No Results */
              <div className="text-center py-16">
                <div className="max-w-md mx-auto">
                  <MapPinIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No providers found
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Try adjusting your search criteria or filters to find what you're looking for.
                  </p>
                  <button
                    onClick={clearAllFilters}
                    className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {showFilters && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Same filter content as sidebar */}
              <div className="space-y-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.provider_type}
                    onChange={(e) => handleFilterChange('provider_type', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Location Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <select
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <div className="flex items-center space-x-1">
                    {renderRatingStars(filters.min_rating)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {filters.min_rating > 0 ? `${filters.min_rating}+ stars` : 'Any rating'}
                  </p>
                </div>

                {/* Price Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <select
                    value={filters.price_range}
                    onChange={(e) => handleFilterChange('price_range', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    {priceRangeOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-8 flex space-x-3">
                <button
                  onClick={clearAllFilters}
                  className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="flex-1 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProviderListingPage;