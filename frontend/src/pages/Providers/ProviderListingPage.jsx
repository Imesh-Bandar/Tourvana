import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAPI } from '../../hooks/useAPI';
import ProviderCard from '../../components/Cards/ProviderCard';
import Pagination from '../../components/common/Pagination';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  MapPinIcon,
  StarIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

const ProviderListingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const providerType = searchParams.get('type') || 'all';
  
  const {
    providers,
    searchLoading,
    searchError,
    searchPagination,
    searchProviders
  } = useAPI();

  const [filters, setFilters] = useState({
    provider_type: providerType,
    location: '',
    search_query: '',
    min_rating: '',
    price_range: '',
    sort_by: 'rating',
    sort_order: 'desc'
  });

  const [showFilters, setShowFilters] = useState(false);

  // Fetch providers when filters change
  useEffect(() => {
    searchProviders(filters, 1);
  }, [filters]);

  // Handle search input change
  const handleSearchChange = (e) => {
    setFilters(prev => ({
      ...prev,
      search_query: e.target.value
    }));
  };

  // Handle location filter change
  const handleLocationChange = (e) => {
    setFilters(prev => ({
      ...prev,
      location: e.target.value
    }));
  };

  // Handle rating filter change
  const handleRatingChange = (rating) => {
    setFilters(prev => ({
      ...prev,
      min_rating: rating === prev.min_rating ? '' : rating
    }));
  };

  // Handle price range filter change
  const handlePriceRangeChange = (priceRange) => {
    setFilters(prev => ({
      ...prev,
      price_range: priceRange === prev.price_range ? '' : priceRange
    }));
  };

  // Handle sort change
  const handleSortChange = (sortBy) => {
    setFilters(prev => ({
      ...prev,
      sort_by: sortBy,
      sort_order: prev.sort_by === sortBy && prev.sort_order === 'desc' ? 'asc' : 'desc'
    }));
  };

  // Handle page change
  const handlePageChange = (page) => {
    searchProviders(filters, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle provider click
  const handleProviderClick = (provider) => {
    navigate(`/providers/${provider.id}`);
  };

  // Handle view details
  const handleViewDetails = (provider) => {
    navigate(`/providers/${provider.id}`, { state: { provider } });
  };

  // Handle book now
  const handleBookNow = (provider) => {
    navigate(`/providers/${provider.id}/book`, { state: { provider } });
  };

  // Clear all filters
  const handleClearFilters = () => {
    setFilters({
      provider_type: providerType,
      location: '',
      search_query: '',
      min_rating: '',
      price_range: '',
      sort_by: 'rating',
      sort_order: 'desc'
    });
  };

  const getCategoryTitle = () => {
    switch (providerType) {
      case 'food_provider':
        return 'Food Providers';
      case 'tour_guide':
        return 'Tour Guides';
      case 'event_manager':
        return 'Event Managers';
      case 'hotel_manager':
        return 'Hotels & Accommodations';
      default:
        return 'All Providers';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">{getCategoryTitle()}</h1>
          <p className="text-lg opacity-90">
            Find the perfect service provider for your needs
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Bar */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search providers..."
                value={filters.search_query}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Location Filter */}
            <div className="relative w-full md:w-64">
              <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Location"
                value={filters.location}
                onChange={handleLocationChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            {/* Filter Toggle Button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <FunnelIcon className="w-5 h-5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <div className="flex gap-2">
                    {[3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => handleRatingChange(rating.toString())}
                        className={`flex items-center gap-1 px-3 py-2 rounded-lg border transition-colors ${
                          filters.min_rating === rating.toString()
                            ? 'bg-orange-500 text-white border-orange-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <StarIcon className="w-4 h-4" />
                        <span>{rating}+</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <div className="flex gap-2">
                    {['low', 'medium', 'high'].map((range) => (
                      <button
                        key={range}
                        onClick={() => handlePriceRangeChange(range)}
                        className={`px-3 py-2 rounded-lg border transition-colors ${
                          filters.price_range === range
                            ? 'bg-orange-500 text-white border-orange-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {range === 'low' ? '$' : range === 'medium' ? '$$' : '$$$'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sort_by}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  >
                    <option value="rating">Rating</option>
                    <option value="created_at">Newest First</option>
                    <option value="name">Name</option>
                  </select>
                </div>
              </div>

              {/* Clear Filters Button */}
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleClearFilters}
                  className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            {searchPagination.totalCount} providers found
          </h2>
          <div className="text-sm text-gray-600">
            Page {searchPagination.currentPage} of {searchPagination.totalPages}
          </div>
        </div>

        {/* Error Display */}
        {searchError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-600 text-sm">{searchError}</p>
          </div>
        )}

        {/* Loading State */}
        {searchLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {providers.map((provider) => (
                <ProviderCard
                  key={provider.id}
                  provider={provider}
                  onClick={handleProviderClick}
                  onViewDetails={handleViewDetails}
                  onBook={handleBookNow}
                  showDetails={true}
                  showActions={true}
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
                Try adjusting your search criteria or clear filters to see more results.
              </p>
              <button
                onClick={handleClearFilters}
                className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderListingPage;