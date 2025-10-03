import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  MagnifyingGlassIcon,
  MapPinIcon,
  StarIcon,
  CalendarIcon,
  ClockIcon,
  UserGroupIcon,
  FunnelIcon,
  CurrencyDollarIcon,
  ShoppingBagIcon,
  BuildingOfficeIcon,
  TicketIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { searchAPI } from '../../services/api';

const BookServicePage = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [filters, setFilters] = useState({
    service_type: 'all',
    search_query: '',
    location: '',
    min_price: '',
    max_price: '',
    min_rating: '',
    sort_by: 'rating',
    page: 1,
    limit: 12
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0
  });

  // Service type categories
  const serviceTypes = [
    { value: 'all', label: 'All Services', icon: '🎯', color: 'bg-gray-100 text-gray-700' },
    { value: 'food', label: 'Food & Dining', icon: '🍔', color: 'bg-orange-100 text-orange-700' },
    { value: 'hotel', label: 'Hotels & Stays', icon: '🏨', color: 'bg-blue-100 text-blue-700' },
    { value: 'event', label: 'Events & Activities', icon: '🎉', color: 'bg-purple-100 text-purple-700' },
    { value: 'tour', label: 'Tours & Guides', icon: '🗺️', color: 'bg-green-100 text-green-700' }
  ];

  useEffect(() => {
    if (user && user.role !== 'tourist') {
      navigate('/');
      return;
    }
    fetchServices();
  }, [filters, user]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await searchAPI.getAllServices(filters);

      if (response.success) {
        setServices(response.data.services || []);
        setPagination(response.data.pagination || pagination);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page on filter change
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookService = (service) => {
    if (!user) {
      navigate('/signin', { state: { from: '/tourist/book-service' } });
      return;
    }

    // Navigate to the unified booking form for provider bookings
    if (service.provider && service.provider.id) {
      navigate(`/booking/provider/${service.provider.id}`, {
        state: { provider: service.provider }
      });
    } else {
      // Fallback to browse pages for specific service types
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
    }
  };

  const handleViewProvider = (service) => {
    navigate(`/provider/${service.provider.id}`);
  };

  const getServiceIcon = (type) => {
    const iconMap = serviceTypes.find(st => st.value === type);
    return iconMap?.icon || '📦';
  };

  const getServiceBadgeColor = (type) => {
    const colorMap = serviceTypes.find(st => st.value === type);
    return colorMap?.color || 'bg-gray-100 text-gray-700';
  };

  const clearFilters = () => {
    setFilters({
      service_type: 'all',
      search_query: '',
      location: '',
      min_price: '',
      max_price: '',
      min_rating: '',
      sort_by: 'rating',
      page: 1,
      limit: 12
    });
  };

  const validateForm = () => {
    const newErrors = {};

    // Required field validations
    if (!bookingDetails.destination) newErrors.destination = 'Destination is required';
    if (!bookingDetails.start_date) newErrors.start_date = 'Start date is required';
    if (!bookingDetails.end_date) newErrors.end_date = 'End date is required';
    if (!bookingDetails.contact_name) newErrors.contact_name = 'Contact name is required';
    if (!bookingDetails.contact_phone) newErrors.contact_phone = 'Contact phone is required';
    if (!bookingDetails.number_of_people || bookingDetails.number_of_people < 1) {
      newErrors.number_of_people = 'Number of people must be at least 1';
    }

    // Date validation
    const start = new Date(bookingDetails.start_date);
    const end = new Date(bookingDetails.end_date);
    if (start >= end) {
      newErrors.end_date = 'End date must be after start date';
    }
    if (start < new Date()) {
      newErrors.start_date = 'Start date cannot be in the past';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!validateForm()) {
        setIsSubmitting(false);
        toast.error('Please fill in all required fields correctly');
        return;
      }

      const response = await api.tourGuide.createBooking(bookingDetails);

      if (response.success) {
        toast.success('Booking request submitted successfully!');
        navigate('/tourist/bookings');
      } else {
        toast.error(response.message || 'Failed to submit booking');
      }
    } catch (error) {
      console.error('Booking submission error:', error);
      toast.error('Error submitting booking request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4">Book Your Perfect Service</h1>
            <p className="text-xl opacity-90 mb-8">
              Discover and book amazing experiences from local providers
            </p>

            {/* Quick Search Bar */}
            <div className="max-w-3xl mx-auto">
              <div className="bg-white rounded-2xl shadow-2xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Search Input */}
                  <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="What are you looking for?"
                      value={filters.search_query}
                      onChange={(e) => handleFilterChange('search_query', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900"
                    />
                  </div>

                  {/* Location Input */}
                  <div className="relative">
                    <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Location"
                      value={filters.location}
                      onChange={(e) => handleFilterChange('location', e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900"
                    />
                  </div>

                  {/* Search Button */}
                  <button
                    onClick={fetchServices}
                    className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <MagnifyingGlassIcon className="w-5 h-5" />
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Service Type Filter Tabs */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Browse by Category</h2>
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium"
            >
              <FunnelIcon className="w-5 h-5" />
              {showAdvancedFilters ? 'Hide' : 'Show'} Filters
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            {serviceTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => handleFilterChange('service_type', type.value)}
                className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium transition-all ${filters.service_type === type.value
                  ? 'bg-orange-500 text-white shadow-md transform scale-105'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                <span className="text-xl">{type.icon}</span>
                <span>{type.label}</span>
              </button>
            ))}
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sort_by}
                    onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="rating">Highest Rated</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="newest">Newest First</option>
                  </select>
                </div>

                {/* Min Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Price ($)
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    value={filters.min_price}
                    onChange={(e) => handleFilterChange('min_price', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Max Price */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Price ($)
                  </label>
                  <input
                    type="number"
                    placeholder="Any"
                    value={filters.max_price}
                    onChange={(e) => handleFilterChange('max_price', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Min Rating */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <div className="flex gap-2">
                    {[3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => handleFilterChange('min_rating', rating.toString())}
                        className={`flex items-center gap-1 px-3 py-2 rounded-lg border transition-all ${filters.min_rating === rating.toString()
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
              </div>

              {/* Clear Filters Button */}
              <div className="mt-4 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <div className="text-gray-600">
            {loading ? (
              <span>Loading services...</span>
            ) : (
              <span>
                Found <strong className="text-gray-900">{pagination.totalCount || services.length}</strong> services
                {filters.service_type !== 'all' && (
                  <span> in <strong className="text-orange-600">{serviceTypes.find(t => t.value === filters.service_type)?.label}</strong></span>
                )}
              </span>
            )}
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-500 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading amazing services...</p>
            </div>
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MagnifyingGlassIcon className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Services Found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your filters or search criteria
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service, idx) => (
                <div
                  key={service._id || idx}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  {/* Service Image */}
                  <div className="relative h-48 bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
                    <span className="text-6xl">{getServiceIcon(service.service_type)}</span>
                    <div className="absolute top-3 right-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getServiceBadgeColor(service.service_type)}`}>
                        {service.service_type?.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Service Details */}
                  <div className="p-6">
                    <div className="mb-3">
                      <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                        {service.name}
                      </h3>
                      <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {service.description || 'Amazing service provided by experienced professionals'}
                      </p>
                    </div>

                    {/* Provider Info */}
                    <div className="mb-4 pb-4 border-b border-gray-200">
                      <p className="text-sm text-gray-700 font-medium">
                        by {service.provider?.name || 'Local Provider'}
                      </p>
                      {service.provider?.location && (
                        <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                          <MapPinIcon className="w-3 h-3" />
                          <span>{service.provider.location}</span>
                        </div>
                      )}
                    </div>

                    {/* Service Features */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {service.price && (
                        <div className="flex items-center gap-2 text-sm">
                          <CurrencyDollarIcon className="w-4 h-4 text-gray-400" />
                          <span className="font-semibold text-orange-600">
                            ${service.price}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1 text-sm">
                        <StarIcon className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-semibold text-gray-900">
                          {service.rating || '4.5'}
                        </span>
                        <span className="text-gray-500 text-xs">
                          ({service.review_count || '24'})
                        </span>
                      </div>

                      {service.availability && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-xs">Available</span>
                        </div>
                      )}

                      {service.capacity && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <UserGroupIcon className="w-4 h-4 text-gray-400" />
                          <span className="text-xs">{service.capacity} max</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleViewProvider(service)}
                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleBookService(service)}
                        className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <ShoppingBagIcon className="w-4 h-4" />
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>

                <div className="flex gap-2">
                  {[...Array(pagination.totalPages)].map((_, index) => {
                    const pageNum = index + 1;
                    // Show first page, last page, current page, and pages around current
                    if (
                      pageNum === 1 ||
                      pageNum === pagination.totalPages ||
                      (pageNum >= pagination.currentPage - 1 && pageNum <= pagination.currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`px-4 py-2 rounded-lg font-medium ${pagination.currentPage === pageNum
                            ? 'bg-orange-500 text-white'
                            : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    } else if (
                      pageNum === pagination.currentPage - 2 ||
                      pageNum === pagination.currentPage + 2
                    ) {
                      return <span key={pageNum} className="px-2">...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BookServicePage;
