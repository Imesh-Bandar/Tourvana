import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import SearchBar from '../../components/Search/SearchBar';
import ProviderCard from '../../components/Cards/ProviderCard';
import Pagination from '../../components/common/Pagination';
import { useAPI } from '../../hooks/useAPI';
import { 
  BuildingStorefrontIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  StarIcon
} from '@heroicons/react/24/outline';

const HomePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const {
    // Use API hook for all backend calls
    providers,
    searchLoading,
    searchError,
    searchPagination,
    searchProviders,
    getProvidersByCategory,
    clearError
  } = useAPI();
  
  const [filters, setFilters] = useState({
    provider_type: 'all',
    location: '',
    date: '',
    search_query: '',
    price_range: '',
    sort_by: 'created_at',
    sort_order: 'desc'
  });
  const [featuredProviders, setFeaturedProviders] = useState({
    food_provider: [],
    tour_guide: [],
    event_manager: [],
    hotel_manager: []
  });
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [featuredLoading, setFeaturedLoading] = useState(false);

  const categories = [
    {
      key: 'food_provider',
      name: 'Food & Dining',
      icon: BuildingStorefrontIcon,
      description: 'Discover local restaurants and food experiences',
      color: 'bg-orange-500',
      browsePath: '/browse/food'
    },
    {
      key: 'tour_guide',
      name: 'Tours & Guides',
      icon: UserGroupIcon,
      description: 'Expert guides for unforgettable experiences',
      color: 'bg-blue-500',
      browsePath: '/browse/tours'
    },
    {
      key: 'event_manager',
      name: 'Events',
      icon: CalendarDaysIcon,
      description: 'Professional event planning and management',
      color: 'bg-green-500',
      browsePath: '/browse/events'
    },
    {
      key: 'hotel_manager',
      name: 'Hotels',
      icon: BuildingOfficeIcon,
      description: 'Comfortable accommodations for your stay',
      color: 'bg-purple-500',
      browsePath: '/browse/hotels'
    }
  ];

  // Fetch providers based on filters - now uses API hook
  const fetchProviders = async (searchFilters = filters, page = 1) => {
    try {
      // Clear any previous search errors
      clearError('search');
      
      // Use the searchProviders function from API hook
      const results = await searchProviders(searchFilters, page);
      
      if (!results) {
        console.error('Search failed - no results returned');
      }
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  // Fetch featured providers for each category - now uses API hook
  const fetchFeaturedProviders = async () => {
    try {
      setFeaturedLoading(true);
      
      // Use Promise.all to fetch all categories in parallel
      const promises = categories.map(async (category) => {
        try {
          // Use the getProvidersByCategory function from API hook
          const providers = await getProvidersByCategory(category.key, { 
            featured: 'true', 
            limit: 4 
          });
          
          return {
            category: category.key,
            providers: providers || []
          };
        } catch (error) {
          console.error(`Error fetching ${category.key} providers:`, error);
          return {
            category: category.key,
            providers: []
          };
        }
      });

      const results = await Promise.all(promises);
      const featuredData = {};
      
      results.forEach(result => {
        featuredData[result.category] = result.providers;
      });
      
      setFeaturedProviders(featuredData);
    } catch (error) {
      console.error('Error fetching featured providers:', error);
    } finally {
      setFeaturedLoading(false);
    }
  };

  // Handle search
  const handleSearch = (searchFilters) => {
    setFilters(searchFilters);
    fetchProviders(searchFilters, 1);
  };

  // Handle filter change
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    fetchProviders(newFilters, 1);
  };

  // Handle page change - now uses API hook pagination
  const handlePageChange = (page) => {
    fetchProviders(filters, page);
  };

  // Handle provider card click
  const handleProviderClick = (provider) => {
    setSelectedProvider(provider);
    // Navigate to provider details page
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

  // Handle category click
  const handleCategoryClick = (categoryKey) => {
    // Navigate to provider listing page with filters
    navigate(`/providers?type=${categoryKey}`);
  };

  // Handle view all click
  const handleViewAllClick = () => {
    navigate('/providers');
  };

  // Initial load
  useEffect(() => {
    fetchProviders();
    fetchFeaturedProviders();
  }, []);

  // Show landing page for tourists or non-authenticated users
  const showLandingPage = !user || user.role === 'tourist';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section - Only for tourists and non-authenticated users */}
      {showLandingPage && (
        <section className="relative bg-gradient-to-r from-orange-500 to-pink-500 text-white">
          <div className="absolute inset-0 bg-black opacity-20"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Discover Amazing Experiences
              </h1>
              <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
                Find the best food, tours, events, and accommodations for your perfect trip
              </p>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mt-12">
                {categories.map((category) => (
                  <div key={category.key} className="text-center">
                    <div className="text-2xl font-bold">
                      {featuredProviders[category.key]?.length || 0}+
                    </div>
                    <div className="text-sm opacity-90">
                      {category.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search Section */}
      <section className={`${showLandingPage ? '-mt-12' : 'pt-8'} relative z-10`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SearchBar
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            initialFilters={filters}
          />
        </div>
      </section>

      {/* Categories Section - Only for landing page */}
      {showLandingPage && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Explore by Category
              </h2>
              <p className="text-lg text-gray-600">
                Find exactly what you're looking for
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <div
                    key={category.key}
                    className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 text-center group"
                  >
                    <div className={`${category.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {category.description}
                    </p>
                    <div className="text-sm text-orange-600 font-medium mb-4">
                      {featuredProviders[category.key]?.length || 0} providers
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCategoryClick(category.key)}
                        className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        View Providers
                      </button>
                      <button
                        onClick={() => navigate(category.browsePath)}
                        className="flex-1 px-3 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        Browse & Book
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Featured Providers Section - Only for landing page */}
      {showLandingPage && Object.values(featuredProviders).some(providers => providers.length > 0) && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Featured Providers
              </h2>
              <p className="text-lg text-gray-600">
                Top-rated and verified service providers
              </p>
            </div>

            {categories.map((category) => {
              const categoryProviders = featuredProviders[category.key];
              if (!categoryProviders || categoryProviders.length === 0) return null;

              return (
                <div key={category.key} className="mb-16">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {category.name}
                    </h3>
                    <button
                      onClick={() => handleCategoryClick(category.key)}
                      className="text-orange-600 hover:text-orange-700 font-medium"
                    >
                      View All →
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categoryProviders.slice(0, 4).map((provider) => (
                      <ProviderCard
                        key={provider.id}
                        provider={provider}
                        onClick={handleProviderClick}
                        onViewDetails={handleViewDetails}
                        onBook={handleBookNow}
                        showDetails={false}
                        showActions={true}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search Results Section */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {filters.search_query || filters.provider_type !== 'all' 
                ? 'Search Results' 
                : 'All Providers'}
            </h2>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {searchPagination.totalCount} results found
              </div>
              <button
                onClick={handleViewAllClick}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
              >
                View All Providers
              </button>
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
                    showActions={true}
                  />
                ))}
              </div>

              {/* Pagination - now uses API hook pagination */}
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
                  Try adjusting your search criteria or browse our featured providers above.
                </p>
                <button
                  onClick={() => handleSearch({
                    provider_type: 'all',
                    location: '',
                    date: '',
                    search_query: '',
                    price_range: '',
                    sort_by: 'created_at',
                    sort_order: 'desc'
                  })}
                  className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;