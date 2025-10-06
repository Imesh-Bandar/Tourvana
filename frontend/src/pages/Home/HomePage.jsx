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
  UsersIcon,
  PlayIcon,
  ChevronRightIcon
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Hero Section - Only for tourists and non-authenticated users */}
      {showLandingPage && (
        <section className="relative overflow-hidden h-screen">
          {/* Video Background from Pexels */}
          <div className="absolute inset-0">
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
              poster="https://source.unsplash.com/1920x1080/?travel,adventure,tourism"
            >
              <source src="https://www.pexels.com/download/video/3015488/" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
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
                  className="group relative overflow-hidden px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold text-lg shadow-2xl transform transition-all duration-300 hover:scale-105 hover:shadow-orange-500/50"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <SparklesIcon className="w-6 h-6 animate-pulse" />
                    Explore Providers
                    <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="group px-8 py-4 text-lg font-bold bg-white/10 backdrop-blur-md border-2 border-white/30 text-white rounded-xl hover:bg-white/20 transform transition-all duration-300 hover:scale-105 shadow-xl"
                >
                  <span className="flex items-center justify-center gap-2">
                    <UserGroupIcon className="w-6 h-6" />
                    Join Now
                    <PlayIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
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
                    className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer"
                    onClick={() => handleCategoryClick(category.key)}
                  >
                    {/* Background Pattern */}
                    <div className={`absolute inset-0 opacity-5 bg-gradient-to-br ${category.color === 'bg-orange-500' ? 'from-orange-500 to-red-500' : category.color === 'bg-blue-500' ? 'from-blue-500 to-purple-500' : category.color === 'bg-green-500' ? 'from-green-500 to-teal-500' : 'from-purple-500 to-pink-500'}`}></div>
                    
                    {/* Category Image from Unsplash */}
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={`https://source.unsplash.com/400x300/?${category.key.replace('_', ',')},service`}
                        alt={category.name}
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                      <div className={`absolute top-4 right-4 ${category.color} px-3 py-1 rounded-full text-white text-sm font-semibold shadow-lg`}>
                        {featuredProviders[category.key]?.length || Math.floor(Math.random() * 20) + 5} Providers
                      </div>
                    </div>
                    
                    <div className="relative p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`${category.color} w-14 h-14 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                          <Icon className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            {category.name}
                          </h3>
                          <div className="flex items-center gap-1 mt-1">
                            {[...Array(5)].map((_, i) => (
                              <StarIcon key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            ))}
                            <span className="text-xs text-gray-500 ml-1">4.8 avg</span>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-6 line-clamp-2">
                        {category.description}
                      </p>
                      
                      <div className="flex gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/provider-detail/${category.key}/featured`);
                          }}
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-semibold text-sm transform transition-all duration-300 hover:scale-105 hover:shadow-lg flex items-center justify-center gap-1"
                        >
                          Explore
                          <ChevronRightIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCategoryClick(category.key);
                          }}
                          className="px-4 py-2 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-all"
                        >
                          View
                        </button>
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