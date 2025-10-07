import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { StarIcon, MapPinIcon } from '@heroicons/react/24/solid';
import {
  UserIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  MusicalNoteIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CheckCircleIcon,
  HomeModernIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

const ProviderListingPage = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchProviders();
  }, [currentPage, selectedTypes, selectedRatings, selectedLocations]);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const response = await api.search.searchProviders({
        page: currentPage,
        limit: 12,
        provider_type: selectedTypes.length > 0 ? selectedTypes.join(',') : 'all',
        search_query: searchTerm || undefined,
        location: selectedLocations.length > 0 ? selectedLocations.join(',') : undefined,
        min_rating: selectedRatings.length > 0 ? Math.min(...selectedRatings) : undefined,
        max_rating: selectedRatings.length > 0 ? Math.max(...selectedRatings) : undefined
      });

      console.log('API Response:', response); // Debug log

      if (response.success) {
        // Ensure providers is always an array
        const providersArray = Array.isArray(response.data) ? response.data :
          (response.data?.providers ? response.data.providers : []);

        setProviders(providersArray);
        setTotalPages(response.pagination?.totalPages || 1);
      } else {
        console.error('Error fetching providers:', response.message);
        setProviders([]);
      }
    } catch (error) {
      console.error('Failed to fetch providers:', error);
      toast.error('Failed to load providers');
      setProviders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchProviders();
  };

  const handleTypeFilter = (type) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
    setCurrentPage(1);
  };

  const handleRatingFilter = (rating) => {
    if (selectedRatings.includes(rating)) {
      setSelectedRatings(selectedRatings.filter(r => r !== rating));
    } else {
      setSelectedRatings([...selectedRatings, rating]);
    }
    setCurrentPage(1);
  };

  const handleLocationFilter = (location) => {
    if (selectedLocations.includes(location)) {
      setSelectedLocations(selectedLocations.filter(l => l !== location));
    } else {
      setSelectedLocations([...selectedLocations, location]);
    }
    setCurrentPage(1);
  };

  const getProviderIcon = (type) => {
    switch (type) {
      case 'tour_guide':
        return <UserIcon className="w-5 h-5" />;
      case 'food_provider':
        return <BuildingStorefrontIcon className="w-5 h-5" />;
      case 'event_manager':
        return <CalendarDaysIcon className="w-5 h-5" />;
      case 'hotel_manager':
        return <HomeModernIcon className="w-5 h-5" />;
      default:
        return <UserIcon className="w-5 h-5" />;
    }
  };

  const getProviderType = (type) => {
    switch (type) {
      case 'tour_guide':
        return 'Tour Guide';
      case 'food_provider':
        return 'Food Provider';
      case 'event_manager':
        return 'Event Manager';
      case 'hotel_manager':
        return 'Hotel Manager';
      default:
        return type;
    }
  };

  const locations = [
    'Colombo', 'Kandy', 'Galle', 'Nuwara Eliya', 'Jaffna', 'Negombo', 'Anuradhapura'
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Service Providers</h1>
          <p className="text-gray-600">Discover and connect with our network of verified service providers</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FunnelIcon className="w-5 h-5 mr-2" />
                  Filters
                </h3>

                {/* Provider Type Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Provider Type</h4>
                  <div className="space-y-2">
                    {['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].map((type) => (
                      <label key={type} className="flex items-center">
                        <input
                          type="checkbox"
                          className="rounded text-orange-500 focus:ring-orange-500 mr-2"
                          checked={selectedTypes.includes(type)}
                          onChange={() => handleTypeFilter(type)}
                        />
                        <span className="text-gray-700">{getProviderType(type)}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Rating Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Rating</h4>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <label key={rating} className="flex items-center">
                        <input
                          type="checkbox"
                          className="rounded text-orange-500 focus:ring-orange-500 mr-2"
                          checked={selectedRatings.includes(rating)}
                          onChange={() => handleRatingFilter(rating)}
                        />
                        <div className="flex items-center">
                          {[...Array(rating)].map((_, i) => (
                            <StarIcon key={i} className="w-4 h-4 text-yellow-400" />
                          ))}
                          {[...Array(5 - rating)].map((_, i) => (
                            <StarIcon key={i} className="w-4 h-4 text-gray-300" />
                          ))}
                          <span className="ml-1 text-gray-700">{rating}+</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Location Filter */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Location</h4>
                  <div className="space-y-2">
                    {locations.map((location) => (
                      <label key={location} className="flex items-center">
                        <input
                          type="checkbox"
                          className="rounded text-orange-500 focus:ring-orange-500 mr-2"
                          checked={selectedLocations.includes(location)}
                          onChange={() => handleLocationFilter(location)}
                        />
                        <span className="text-gray-700">{location}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:w-3/4 space-y-6">
            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow-sm p-4">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="flex-1 relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search providers by name, services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 bg-orange-500 text-white font-medium rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Search
                </button>
              </form>
            </div>

            {/* Providers Grid */}
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
              </div>
            ) : (
              <>
                {providers && providers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {Array.isArray(providers) && providers.map((provider) => (
                      <div key={provider._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                        <Link to={`/providers/${provider._id}`} className="block">
                          {/* Header with cover image */}
                          <div className="relative h-24 bg-gradient-to-r from-orange-500 to-orange-600">
                            {/* Verified badge */}
                            {provider.verified && (
                              <div className="absolute top-2 right-2 bg-white rounded-full p-1">
                                <CheckCircleIcon className="w-5 h-5 text-green-500" />
                              </div>
                            )}
                          </div>

                          {/* Provider avatar */}
                          <div className="relative px-6 pb-6">
                            <div className="absolute -top-12 left-6">
                              <div className="bg-white rounded-full p-1 shadow-md">
                                <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                                  {provider.profile_picture ? (
                                    <img
                                      src={provider.profile_picture}
                                      alt={provider.name}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/80?text=User';
                                      }}
                                    />
                                  ) : (
                                    <div className="bg-orange-500 text-white w-10 h-10 rounded-full flex items-center justify-center">
                                      {getProviderIcon(provider.primary_role)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Provider info */}
                            <div className="pt-10">
                              <h3 className="text-lg font-semibold text-gray-900 mb-1">{provider.name}</h3>

                              <div className="flex items-center text-sm text-gray-500 mb-2">
                                <div className="flex items-center">
                                  {getProviderIcon(provider.primary_role)}
                                  <span className="ml-1">{getProviderType(provider.primary_role)}</span>
                                </div>
                                {provider.location && (
                                  <div className="flex items-center ml-4">
                                    <MapPinIcon className="w-4 h-4 text-gray-400" />
                                    <span className="ml-1">{provider.location}</span>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center mb-3">
                                <div className="flex items-center">
                                  {[...Array(5)].map((_, i) => (
                                    <StarIcon
                                      key={i}
                                      className={`w-4 h-4 ${i < (provider.avg_rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`}
                                    />
                                  ))}
                                  <span className="ml-1 text-sm text-gray-500">
                                    ({provider.reviews_count || 0} reviews)
                                  </span>
                                </div>
                              </div>

                              {provider.bio && (
                                <p className="text-sm text-gray-600 line-clamp-2">{provider.bio}</p>
                              )}

                              {/* Provider specializations or services */}
                              {provider.specializations && provider.specializations.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1">
                                  {provider.specializations.slice(0, 3).map((spec, index) => (
                                    <span key={index} className="inline-block px-2 py-1 bg-orange-50 text-orange-700 text-xs rounded">
                                      {spec}
                                    </span>
                                  ))}
                                  {provider.specializations.length > 3 && (
                                    <span className="inline-block px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded">
                                      +{provider.specializations.length - 3} more
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* View profile button */}
                              <div className="mt-4">
                                <div className="px-4 py-2 bg-orange-100 text-orange-600 text-sm text-center rounded-lg font-medium hover:bg-orange-200 transition-colors">
                                  View Profile
                                </div>
                              </div>
                            </div>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl shadow-sm py-12 px-6 text-center">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No providers found</h3>
                    <p className="text-gray-600">
                      Try adjusting your filters or search terms to find what you're looking for.
                    </p>
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <nav className="inline-flex rounded-md shadow">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-l-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Previous
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentPage(i + 1)}
                          className={`px-4 py-2 border text-sm font-medium ${currentPage === i + 1
                            ? 'bg-orange-500 text-white border-orange-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      <button
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-r-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                )}
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
export default ProviderListingPage