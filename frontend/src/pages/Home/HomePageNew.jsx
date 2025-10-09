import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  StarIcon,
  ShoppingCartIcon,
  CalendarIcon,
  HomeIcon,
  UsersIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';
import { searchAPI, foodProviderAPI, foodPackageAPI } from '../../services/api';

const HomePageNew = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [filters, setFilters] = useState({
    service_type: 'all',
    search_query: '',
    location: '',
    page: 1,
    limit: 20
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0
  });
  const [expandedProviders, setExpandedProviders] = useState({});
  const [providerDetails, setProviderDetails] = useState({});

  useEffect(() => {
    fetchServices();
  }, [filters]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getAllServices(filters);

      if (response.success) {
        setServices(response.data.services || []);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewProvider = (service) => {
    navigate(`/provider/${service.provider.id}`);
  };

  const handleBookService = (service) => {
    if (!user) {
      navigate('/signin');
      return;
    }

    // Navigate to appropriate booking page based on service type
    const bookingRoutes = {
      food: '/browse/food',
      event: '/browse/events',
      hotel: '/browse/hotels',
      tour: '/browse/tours'
    };

    const route = bookingRoutes[service.service_type];
    if (route) {
      navigate(route);
    }
  };

  const toggleProviderDetails = async (providerId, serviceType) => {
    // Toggle expansion
    const newExpandedState = { ...expandedProviders };
    newExpandedState[providerId] = !newExpandedState[providerId];
    setExpandedProviders(newExpandedState);

    // If expanding and details not loaded, fetch them
    if (newExpandedState[providerId] && !providerDetails[providerId]) {
      try {
        if (serviceType === 'food') {
          // Fetch food provider's menu items and packages
          const [menuResponse, packagesResponse] = await Promise.all([
            searchAPI.getProviderItems(providerId, { limit: 10 }),
            foodPackageAPI.getPackagesByProvider(providerId, { limit: 10 })
          ]);

          setProviderDetails(prev => ({
            ...prev,
            [providerId]: {
              menuItems: menuResponse?.data?.items || [],
              packages: packagesResponse?.data?.packages || []
            }
          }));
        }
      } catch (error) {
        console.error('Error fetching provider details:', error);
        setProviderDetails(prev => ({
          ...prev,
          [providerId]: {
            menuItems: [],
            packages: [],
            error: 'Failed to load details'
          }
        }));
      }
    }
  };

  const getServiceIcon = (type) => {
    const icons = {
      food: '🍔',
      event: '🎉',
      hotel: '🏨',
      tour: '🗺️'
    };
    return icons[type] || '📦';
  };

  const getServiceBadgeColor = (type) => {
    const colors = {
      food: 'bg-orange-100 text-orange-700',
      event: 'bg-purple-100 text-purple-700',
      hotel: 'bg-blue-100 text-blue-700',
      tour: 'bg-green-100 text-green-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  const getUnsplashImage = (type, name) => {
    const imageQueries = {
      food: 'restaurant,food,cuisine,meal',
      event: 'event,party,celebration,concert',
      hotel: 'hotel,resort,accommodation,luxury',
      tour: 'travel,tourism,adventure,destination'
    };

    const query = imageQueries[type] || 'service';
    const seed = name ? name.charCodeAt(0) : Math.floor(Math.random() * 1000);
    return `https://source.unsplash.com/600x400/?${query}&sig=${seed}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section >
        {/* Background Video */}
        {/* <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover z-0"
        >
          <source src="/videos/hero-video.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video> */}

        <img
          src="https://images.unsplash.com/photo-1572147333677-56a615abcae4?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          className="absolute inset-0 w-full h-full object-cover z-0"
        />

        {/* Dark overlay for better text readability */}
        {/* <div className="absolute inset-0 bg-black opacity-40 z-10"></div> */}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 z-20">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Discover Amazing Services
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-95">
              Browse food, events, hotels, and tours from verified providers
            </p>

            {/* Quick Action Button for Tourists */}
            {user && user.role === 'tourist' && (
              <div className="mb-8">
                <button
                  onClick={() => navigate('/tourist/book-service')}
                  className="bg-white text-orange-600 px-8 py-4 rounded-full font-bold text-lg shadow-2xl hover:shadow-xl hover:scale-105 transition-all duration-300 inline-flex items-center gap-3"
                >
                  <ShoppingCartIcon className="w-6 h-6" />
                  Book Your Perfect Service
                  <span className="text-2xl">→</span>
                </button>
              </div>
            )}

            {/* Service Type Filters */}
            <div className="flex justify-center gap-4 flex-wrap mt-12">
              {[
                { value: 'all', label: 'All Services', icon: '🌟' },
                { value: 'food', label: 'Food', icon: '🍔' },
                { value: 'event', label: 'Events', icon: '🎉' },
                { value: 'hotel', label: 'Hotels', icon: '🏨' },
                { value: 'tour', label: 'Tours', icon: '🗺️' }
              ].map((type) => (
                <button
                  key={type.value}
                  onClick={() => setFilters({ ...filters, service_type: type.value, page: 1 })}
                  className={`px-6 py-3 rounded-full font-semibold transition-all ${filters.service_type === type.value
                      ? 'bg-white text-orange-600 shadow-lg scale-105'
                      : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                    }`}
                >
                  <span className="mr-2">{type.icon}</span>
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <section className="-mt-8 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* <div className="bg-white rounded-xl shadow-lg p-6"> */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={filters.search_query}
                  onChange={(e) => setFilters({ ...filters, search_query: e.target.value, page: 1 })}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div className="relative">
                <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Location..."
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value, page: 1 })}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={() => fetchServices()}
                className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 font-semibold transition-colors"
              >
                Search
              </button>
            </div>
          </div>
        {/* </div> */}
      </section>

      {/* Services Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              Available Services
            </h2>
            <p className="text-gray-600">
              {pagination.totalCount} services found
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
            </div>
          ) : services.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100"
                >
                  {/* Service Image/Icon */}
                  <div className="h-56 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center relative overflow-hidden">
                    <img
                      src={getUnsplashImage(service.service_type, service.name)}
                      alt={service.name}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center" style={{ display: 'none' }}>
                      <span className="text-7xl drop-shadow-lg">{getServiceIcon(service.service_type)}</span>
                    </div>
                    {service.availability === false && (
                      <div className="absolute top-0 left-0 right-0 bottom-0 bg-black bg-opacity-60 flex items-center justify-center backdrop-blur-sm">
                        <span className="bg-red-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                          Unavailable
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    {/* Service Type Badge */}
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold ${getServiceBadgeColor(service.service_type)}`}>
                        <span>{getServiceIcon(service.service_type)}</span>
                        {service.service_type.charAt(0).toUpperCase() + service.service_type.slice(1)}
                      </span>
                    </div>

                    {/* Service Name */}
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                      {service.name}
                    </h3>

                    {/* Service Description */}
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {service.description || 'No description available'}
                    </p>

                    {/* Provider Info */}
                    <div className="border-t pt-3 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        {service.provider.profile_picture ? (
                          <img
                            src={service.provider.profile_picture}
                            alt={service.provider.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
                            <span className="text-orange-600 font-semibold text-sm">
                              {service.provider.name?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {service.provider.business_name || service.provider.name}
                          </p>
                          <div className="flex items-center gap-1">
                            <StarIcon className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <span className="text-xs text-gray-600">
                              {service.provider.rating?.toFixed(1) || '4.5'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleViewProvider(service)}
                        className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                      >
                        View Provider Profile →
                      </button>
                    </div>

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-2xl font-bold text-orange-600">
                          ${service.price?.toFixed(2) || '0.00'}
                        </span>
                        {service.service_type === 'hotel' && (
                          <span className="text-sm text-gray-500"> / night</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <button
                        onClick={() => handleBookService(service)}
                        disabled={service.availability === false}
                        className={`w-full px-5 py-3 rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-2 ${service.availability === false
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-md hover:shadow-lg'
                          }`}
                      >
                        {service.availability === false ? (
                          <>
                            <span>❌</span> Unavailable
                          </>
                        ) : (
                          <>
                            <span>🎫</span> Book Now
                          </>
                        )}
                      </button>
                      
                      {/* Show details toggle for food providers */}
                      {service.service_type === 'food' && service.provider?.id && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleProviderDetails(service.provider.id, service.service_type);
                          }}
                          className="w-full px-4 py-2 rounded-lg border-2 border-orange-500 text-orange-600 font-semibold hover:bg-orange-50 transition-all duration-200 flex items-center justify-center gap-2"
                        >
                          {expandedProviders[service.provider.id] ? (
                            <>
                              <ChevronUpIcon className="w-4 h-4" />
                              Hide Menu & Packages
                            </>
                          ) : (
                            <>
                              <ChevronDownIcon className="w-4 h-4" />
                              View Menu & Packages
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Provider Details Expansion (Food Providers) */}
                  {service.service_type === 'food' && expandedProviders[service.provider?.id] && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-xl border-t-2 border-orange-200">
                      <h4 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <span>📋</span> {service.provider.business_name || service.provider.name}'s Menu
                      </h4>
                      
                      {providerDetails[service.provider.id] ? (
                        <div className="space-y-4">
                          {/* Food Packages */}
                          {providerDetails[service.provider.id].packages?.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-gray-800 mb-2 flex items-center gap-1">
                                <span>📦</span> Packages ({providerDetails[service.provider.id].packages.length})
                              </h5>
                              <div className="space-y-2">
                                {providerDetails[service.provider.id].packages.slice(0, 3).map((pkg, idx) => (
                                  <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                                    <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                        <p className="font-semibold text-gray-900">{pkg.package_name || pkg.name}</p>
                                        <p className="text-xs text-gray-600 line-clamp-1">{pkg.description}</p>
                                        {pkg.food_items?.length > 0 && (
                                          <p className="text-xs text-orange-600 mt-1">
                                            {pkg.food_items.length} items included
                                          </p>
                                        )}
                                      </div>
                                      <div className="text-right">
                                        <p className="font-bold text-orange-600">${pkg.discounted_price || pkg.total_price || pkg.price}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {providerDetails[service.provider.id].packages.length > 3 && (
                                  <p className="text-xs text-gray-500 text-center">
                                    +{providerDetails[service.provider.id].packages.length - 3} more packages
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                          
                          {/* Menu Items */}
                          {providerDetails[service.provider.id].menuItems?.length > 0 && (
                            <div>
                              <h5 className="font-semibold text-gray-800 mb-2 flex items-center gap-1">
                                <span>🍽️</span> Menu Items ({providerDetails[service.provider.id].menuItems.length})
                              </h5>
                              <div className="space-y-2">
                                {providerDetails[service.provider.id].menuItems.slice(0, 3).map((item, idx) => (
                                  <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                                    <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                        <p className="font-semibold text-gray-900">{item.name}</p>
                                        <p className="text-xs text-gray-600 line-clamp-1">{item.description}</p>
                                        {item.category && (
                                          <span className="inline-block mt-1 px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full">
                                            {item.category}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-right">
                                        <p className="font-bold text-orange-600">${item.price}</p>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {providerDetails[service.provider.id].menuItems.length > 3 && (
                                  <p className="text-xs text-gray-500 text-center">
                                    +{providerDetails[service.provider.id].menuItems.length - 3} more items
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                          
                          {/* View Full Menu Button */}
                          <button
                            onClick={() => handleViewProvider(service)}
                            className="w-full px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-semibold"
                          >
                            View Full Menu & All Details →
                          </button>
                          
                          {/* Error or No Data */}
                          {providerDetails[service.provider.id].error && (
                            <p className="text-sm text-red-600 text-center">
                              {providerDetails[service.provider.id].error}
                            </p>
                          )}
                          {!providerDetails[service.provider.id].menuItems?.length && 
                           !providerDetails[service.provider.id].packages?.length && 
                           !providerDetails[service.provider.id].error && (
                            <p className="text-sm text-gray-500 text-center">
                              No menu items or packages available yet
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex justify-center py-4">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No services found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your filters or search criteria
                </p>
                <button
                  onClick={() => setFilters({
                    service_type: 'all',
                    search_query: '',
                    location: '',
                    page: 1,
                    limit: 20
                  })}
                  className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          )}

          {/* Pagination */}
          {!loading && services.length > 0 && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12">
              <button
                onClick={() => setFilters({ ...filters, page: Math.max(1, filters.page - 1) })}
                disabled={filters.page === 1}
                className="px-4 py-2 rounded-lg border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>

              <span className="px-4 py-2 text-gray-700">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={() => setFilters({ ...filters, page: Math.min(pagination.totalPages, filters.page + 1) })}
                disabled={filters.page === pagination.totalPages}
                className="px-4 py-2 rounded-lg border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Quick Browse Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Quick Browse
            </h2>
            <p className="text-lg text-gray-600">
              Explore by category
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { type: 'food', title: 'Food & Dining', icon: '🍔', route: '/browse/food', color: 'from-orange-500 to-red-500' },
              { type: 'event', title: 'Events', icon: '🎉', route: '/browse/events', color: 'from-purple-500 to-pink-500' },
              { type: 'hotel', title: 'Hotels', icon: '🏨', route: '/browse/hotels', color: 'from-blue-500 to-cyan-500' },
              { type: 'tour', title: 'Tours', icon: '🗺️', route: '/browse/tours', color: 'from-green-500 to-teal-500' }
            ].map((category) => (
              <div
                key={category.type}
                onClick={() => navigate(category.route)}
                className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow cursor-pointer overflow-hidden group"
              >
                <div className={`h-32 bg-gradient-to-br ${category.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                  <span className="text-6xl">{category.icon}</span>
                </div>
                <div className="p-4 text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {category.title}
                  </h3>
                  <p className="text-orange-600 font-medium text-sm">
                    Browse Now →
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePageNew;
