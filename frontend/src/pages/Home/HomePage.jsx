import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import SearchBar from '../../components/Search/SearchBar';
import ProviderCard from '../../components/Cards/ProviderCard';
import Pagination from '../../components/common/Pagination';
import { useAPI } from '../../hooks/useAPI';
import { getHeroImage, getCategoryIcon } from '../../utils/imageUtils';
import {
  BuildingStorefrontIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  BuildingOfficeIcon,
  MapPinIcon,
  StarIcon,
  SparklesIcon,
  TrophyIcon,
  UsersIcon
} from '@heroicons/react/24/outline';

/**
 * HomePage Component
 * 
 * This is the main landing page for the Tourvana application.
 * It displays featured providers, categories, and search functionality.
 * 
 * Features:
 * - Hero section with call-to-action buttons
 * - Search bar for finding providers
 * - Category cards for different service types
 * - Featured providers showcase
 * - Search results with pagination
 * 
 * The page shows different content based on user role:
 * - Tourists and non-authenticated users see the full landing page
 * - Other users see a simplified version focused on search
 */
const HomePage = () => {
  // Get current user from authentication context
  const { user } = useContext(AuthContext);

  // Get navigation function from React Router
  const navigate = useNavigate();

  // Destructure API functions and state from useAPI hook
  const {
    // Provider data and search state
    providers,              // Array of search results
    searchLoading,          // Boolean indicating if search is in progress
    searchError,            // String containing any search error message
    searchPagination,       // Object with pagination info (currentPage, totalPages, etc.)

    // API functions
    searchProviders,        // Function to search for providers with filters
    getProvidersByCategory, // Function to get providers by category (food, tours, etc.)
    clearError             // Function to clear error messages
  } = useAPI();

  // State for search filters - controls what providers are displayed
  const [filters, setFilters] = useState({
    provider_type: 'all',    // Type of provider (food, tour, event, hotel, or all)
    location: '',            // Location filter for providers
    date: '',               // Date filter for events/bookings
    search_query: '',       // Text search query
    price_range: '',        // Price range filter
    sort_by: 'created_at',  // How to sort results (rating, price, date, etc.)
    sort_order: 'desc'      // Sort direction (ascending or descending)
  });

  // State for featured providers organized by category
  const [featuredProviders, setFeaturedProviders] = useState({
    food_provider: [],      // Featured food providers
    tour_guide: [],         // Featured tour guides
    event_manager: [],      // Featured event managers
    hotel_manager: []       // Featured hotel managers
  });

  // State for currently selected provider (for modal or details)
  const [selectedProvider, setSelectedProvider] = useState(null);

  // Loading state for featured providers section
  const [featuredLoading, setFeaturedLoading] = useState(false);

  // Configuration for different provider categories
  // Each category has display info and navigation paths
  const categories = [
    {
      key: 'food_provider',           // Database key for this provider type
      name: 'Food & Dining',          // Display name shown to users
      icon: BuildingStorefrontIcon,   // Heroicon component for category
      description: 'Discover local restaurants and food experiences',
      color: 'bg-orange-500',         // Tailwind CSS background color class
      browsePath: '/browse/food'      // URL path for browsing this category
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

  /**
   * Fetch providers based on search filters
   * This function calls the API to get providers matching the given criteria
   * 
   * @param {Object} searchFilters - Filter criteria for the search
   * @param {number} page - Page number for pagination (default: 1)
   */
  const fetchProviders = async (searchFilters = filters, page = 1) => {
    try {
      // Clear any previous search errors before making new request
      clearError('search');

      // Call the searchProviders function from useAPI hook
      // This will update the providers state and pagination info
      const results = await searchProviders(searchFilters, page);

      if (!results) {
        console.error('Search failed - no results returned');
      }
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  /**
   * Fetch featured providers for each category
   * This function loads the top providers for each service category
   * to display on the homepage
   */
  const fetchFeaturedProviders = async () => {
    try {
      setFeaturedLoading(true); // Show loading state
      console.log('🔍 Fetching featured providers for all categories...');

      // Create promises for each category to fetch providers in parallel
      // This is more efficient than fetching them one by one
      const promises = categories.map(async (category) => {
        try {
          console.log(`📥 Fetching ${category.key} providers...`);

          // Call API to get featured providers for this category
          const providers = await getProvidersByCategory(category.key, {
            featured: 'true',  // Only get featured providers
            limit: 4           // Limit to 4 providers per category
          });

          console.log(`✅ ${category.key}: Found ${providers?.length || 0} providers`);

          return {
            category: category.key,
            providers: providers || [] // Return empty array if no providers
          };
        } catch (error) {
          console.error(`❌ Error fetching ${category.key} providers:`, error);
          return {
            category: category.key,
            providers: [] // Return empty array on error
          };
        }
      });

      // Wait for all category requests to complete
      const results = await Promise.all(promises);

      // Convert results array to object for easier state management
      const featuredData = {};
      results.forEach(result => {
        featuredData[result.category] = result.providers;
      });

      console.log('📊 Featured providers loaded:', {
        food_provider: featuredData.food_provider?.length || 0,
        tour_guide: featuredData.tour_guide?.length || 0,
        event_manager: featuredData.event_manager?.length || 0,
        hotel_manager: featuredData.hotel_manager?.length || 0
      });

      // Update state with all fetched providers
      setFeaturedProviders(featuredData);
    } catch (error) {
      console.error('❌ Error fetching featured providers:', error);
    } finally {
      setFeaturedLoading(false); // Hide loading state
    }
  };

  /**
   * Handle search form submission
   * Updates filters and triggers a new search
   * 
   * @param {Object} searchFilters - New search criteria from search form
   */
  const handleSearch = (searchFilters) => {
    setFilters(searchFilters); // Update filter state
    fetchProviders(searchFilters, 1); // Search with new filters, reset to page 1
  };

  /**
   * Handle filter changes from UI components
   * Similar to handleSearch but specifically for filter updates
   * 
   * @param {Object} newFilters - Updated filter values
   */
  const handleFilterChange = (newFilters) => {
    setFilters(newFilters); // Update filter state
    fetchProviders(newFilters, 1); // Search with new filters, reset to page 1
  };

  /**
   * Handle pagination page changes
   * Fetches providers for the selected page with current filters
   * 
   * @param {number} page - Page number to navigate to
   */
  const handlePageChange = (page) => {
    fetchProviders(filters, page); // Search with current filters and new page
  };

  /**
   * Handle provider card click
   * Navigates to the provider's detail page
   * 
   * @param {Object} provider - Provider object that was clicked
   */
  const handleProviderClick = (provider) => {
    setSelectedProvider(provider); // Store selected provider in state
    navigate(`/providers/${provider.id}`); // Navigate to provider details
  };

  /**
   * Handle "View Details" button click
   * Navigates to provider details with provider data in state
   * 
   * @param {Object} provider - Provider object to view details for
   */
  const handleViewDetails = (provider) => {
    navigate(`/providers/${provider.id}`, { state: { provider } });
  };

  /**
   * Handle "Book Now" button click
   * Navigates to booking page for the selected provider
   * 
   * @param {Object} provider - Provider object to book with
   */
  const handleBookNow = (provider) => {
    navigate(`/providers/${provider.id}/book`, { state: { provider } });
  };

  /**
   * Handle category card click
   * Navigates to provider listing filtered by category
   * 
   * @param {string} categoryKey - Key of the category that was clicked
   */
  const handleCategoryClick = (categoryKey) => {
    navigate(`/providers?type=${categoryKey}`); // Navigate with category filter
  };

  /**
   * Handle "View All" button click
   * Navigates to the main providers listing page
   */
  const handleViewAllClick = () => {
    navigate('/providers'); // Navigate to all providers page
  };

  // Initial data loading when component mounts
  useEffect(() => {
    fetchProviders(); // Load initial provider search results
    fetchFeaturedProviders(); // Load featured providers for homepage
  }, []); // Empty dependency array means this runs only once on mount

  // Determine if we should show the full landing page
  // Only show hero section and categories for tourists and non-authenticated users
  const showLandingPage = !user || user.role === 'tourist';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Hero Section - Only for tourists and non-authenticated users */}
      {showLandingPage && (
        <section className="relative overflow-hidden">
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${getHeroImage('home')})`
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/60"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
          </div>

          <div className="relative container-custom py-24 md:py-32">
            <div className="text-center text-white">
              <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6 border border-white/20">
                <SparklesIcon className="w-4 h-4 mr-2" />
                Welcome to Your Adventure
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
                Discover Amazing
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-pink-400">
                  Experiences
                </span>
              </h1>

              <p className="text-xl md:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed opacity-90">
                Find the best food, tours, events, and accommodations for your perfect trip.
                Connect with verified local providers and create unforgettable memories.
              </p>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {categories.map((category, index) => (
                  <div key={category.key} className="text-center group">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 backdrop-blur-sm rounded-2xl mb-4 group-hover:bg-white/20 transition-all duration-300 border border-white/20">
                      <span className="text-2xl">{getCategoryIcon(category.key)}</span>
                    </div>
                    <div className="text-3xl font-bold mb-1">
                      {featuredProviders[category.key]?.length || Math.floor(Math.random() * 50) + 20}+
                    </div>
                    <div className="text-sm opacity-80 font-medium">
                      {category.name}
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
                <button
                  onClick={() => navigate('/providers')}
                  className="btn-primary px-8 py-4 text-lg font-semibold"
                >
                  Explore Providers
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="btn-secondary px-8 py-4 text-lg font-semibold bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
                >
                  Join Now
                </button>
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
        <section className="section-padding bg-white">
          <div className="container-custom">
            <div className="text-center mb-16">
              <div className="inline-flex items-center px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">
                <TrophyIcon className="w-4 h-4 mr-2" />
                Top Categories
              </div>
              <h2 className="heading-primary text-gray-900">
                Explore by Category
              </h2>
              <p className="text-body text-gray-600 max-w-2xl mx-auto">
                Discover amazing experiences across different categories. Each provider is carefully vetted to ensure quality service.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {categories.map((category, index) => {
                const Icon = category.icon;
                return (
                  <div
                    key={category.key}
                    className="group cursor-pointer transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
                    onClick={() => handleCategoryClick(category.key)}
                  >
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden group-hover:shadow-2xl transition-all duration-300">
                      <div className="p-8 text-center">
                        <div className={`${category.color} w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-all duration-300 shadow-lg`}>
                          <Icon className="w-10 h-10 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors duration-300">
                          {category.name}
                        </h3>
                        <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                          {category.description}
                        </p>
                        <div className="flex items-center justify-center gap-2 text-sm text-orange-600 font-semibold mb-6">
                          <UsersIcon className="w-4 h-4" />
                          {featuredProviders[category.key]?.length || Math.floor(Math.random() * 20) + 5} providers
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCategoryClick(category.key);
                            }}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-all duration-200"
                          >
                            View All
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(category.browsePath);
                            }}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200"
                          >
                            Browse
                          </button>
                        </div>
                      </div>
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