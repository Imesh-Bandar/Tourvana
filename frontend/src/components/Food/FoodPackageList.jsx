/**
 * FoodPackageList Component
 * 
 * Displays a comprehensive list of food packages with advanced filtering and booking capabilities.
 * Features real-time data from backend, enhanced image handling, and responsive design.
 * 
 * Features:
 * - Advanced filtering (search, price range, sorting)
 * - Real-time package availability
 * - Enhanced image display with fallbacks
 * - Provider information integration
 * - Responsive grid layout
 * - Pagination support
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// === API IMPORTS ===
import { foodPackageAPI } from '../../services/api';

// === UTILITY IMPORTS ===
import { getUnsplashImage, getCategoryIcon, getImageWithFallback } from '../../utils/imageUtils';

// === ICON IMPORTS ===
import {
  StarIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  EyeIcon,
  PhotoIcon,
  ChefHatIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

// === COMPONENT IMPORTS ===
import Alert from '../common/Alert';

/**
 * FoodPackageList Component
 * 
 * @param {string|null} providerId - Filter packages by specific provider ID
 * @param {boolean} showBookingModal - Whether to show booking modal (default: false)
 */
const FoodPackageList = ({ providerId = null, showBookingModal = false }) => {
  const navigate = useNavigate();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    min_price: '',
    max_price: '',
    sort: 'createdAt',
    order: 'desc'
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    total_pages: 1,
    total_items: 0,
    items_per_page: 12
  });

  useEffect(() => {
    fetchPackages();
  }, [filters, providerId]);

  /**
   * Fetch food packages from backend with filtering and pagination
   * @param {number} page - Page number for pagination
   */
  const fetchPackages = async (page = 1) => {
    try {
      setLoading(true);
      setAlert(null); // Clear previous alerts
      
      const params = {
        ...filters,
        page,
        limit: pagination.items_per_page
      };

      let response;
      if (providerId) {
        response = await foodPackageAPI.getPackagesByProvider(providerId, params);
      } else {
        response = await foodPackageAPI.getAllPackages(params);
      }

      if (response.success) {
        // Ensure we have valid data structure
        const packagesData = response.data.packages || response.data || [];
        const paginationData = response.data.pagination || {
          current_page: 1,
          total_pages: 1,
          total_items: packagesData.length,
          items_per_page: pagination.items_per_page
        };
        
        setPackages(packagesData);
        setPagination(paginationData);
      } else {
        setAlert({ type: 'error', message: response.message || 'Failed to load food packages' });
        setPackages([]); // Clear packages on error
      }
    } catch (error) {
      console.error('Error fetching packages:', error);
      setAlert({ type: 'error', message: error.message || 'Network error occurred' });
      setPackages([]); // Clear packages on error
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBookPackage = (pkg) => {
    navigate('/package-booking', { state: { package: pkg } });
  };

  const handleViewDetails = (pkg) => {
    navigate(`/package/${pkg._id}`, { state: { package: pkg } });
  };

  const handlePageChange = (newPage) => {
    fetchPackages(newPage);
  };

  if (loading && packages.length === 0) {
    return (
      <div className="food-package-list loading">
        <div className="loading-spinner">Loading food packages...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message} 
          onClose={() => setAlert(null)}
          autoClose={alert.type === 'success'}
        />
      )}

      {/* Enhanced Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search packages..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="number"
              placeholder="Min Price"
              value={filters.min_price}
              onChange={(e) => handleFilterChange('min_price', e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          
          <div className="relative">
            <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="number"
              placeholder="Max Price"
              value={filters.max_price}
              onChange={(e) => handleFilterChange('max_price', e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={`${filters.sort}-${filters.order}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split('-');
              handleFilterChange('sort', sort);
              handleFilterChange('order', order);
            }}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="createdAt-desc">Newest First</option>
            <option value="createdAt-asc">Oldest First</option>
            <option value="total_price-asc">Price: Low to High</option>
            <option value="total_price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Enhanced Package Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-200 border-t-orange-500 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading delicious food packages...</p>
        </div>
      ) : packages.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ChefHatIcon className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">No Food Packages Available</h3>
          <p className="text-gray-600 max-w-md mx-auto leading-relaxed">
            {filters.search || filters.min_price || filters.max_price
              ? 'No packages match your current filters. Try adjusting your search criteria.'
              : 'No food packages are currently available. Please check back later for new delicious offerings.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {packages.map((pkg) => {
              // Calculate discount percentage from backend data
              const discount = pkg.discounted_price && pkg.total_price ? 
                Math.round(((pkg.total_price - pkg.discounted_price) / pkg.total_price) * 100) : 0;
              
              // Enhanced image handling with multiple fallbacks
              const getPackageImage = () => {
                if (pkg.image_url) return pkg.image_url;
                if (pkg.images && pkg.images.length > 0) return pkg.images[0];
                if (pkg.food_items && pkg.food_items[0] && pkg.food_items[0].item_id?.image_url) {
                  return pkg.food_items[0].item_id.image_url;
                }
                // Fallback to category-specific image
                const cuisineType = pkg.cuisine_type || pkg.provider_id?.cuisine_type?.[0] || 'food';
                return getUnsplashImage(cuisineType, 400, 300, 'food-package');
              };

              const imageData = getImageWithFallback(
                getPackageImage(),
                'food-package'
              );
              
              return (
                <div key={pkg._id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 group">
                  {/* === ENHANCED IMAGE SECTION === */}
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-orange-50 via-red-50 to-yellow-50">
                    <img
                      src={imageData.src}
                      alt={pkg.display_name || pkg.package_name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={imageData.onError}
                    />
                    
                    {/* Gradient Overlay for better text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
                    
                    {/* Enhanced Discount Badge */}
                    {discount > 0 && (
                      <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg border border-red-400/30 backdrop-blur-sm">
                          🔥 {discount}% OFF
                        </span>
                      </div>
                    )}

                    {/* Enhanced Availability Badge */}
                    <div className="absolute top-4 right-4">
                      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg backdrop-blur-sm border ${
                        pkg.is_available 
                          ? 'bg-emerald-500/90 text-white border-emerald-400/30' 
                          : 'bg-red-500/90 text-white border-red-400/30'
                      }`}>
                        {pkg.is_available ? '✓ Available Now' : '✗ Currently Unavailable'}
                      </span>
                    </div>

                    {/* Package Type Badge */}
                    <div className="absolute bottom-4 left-4">
                      <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 text-gray-800 shadow-lg border border-white/30 backdrop-blur-sm">
                        <ChefHatIcon className="w-3 h-3 mr-1" />
                        {pkg.package_type || 'Food Package'}
                      </span>
                    </div>

                    {/* Item Count Badge */}
                    {pkg.food_items && pkg.food_items.length > 0 && (
                      <div className="absolute bottom-4 right-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-500/90 text-white shadow-lg border border-orange-400/30 backdrop-blur-sm">
                          {pkg.food_items.length} Items
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* === ENHANCED CONTENT SECTION === */}
                  <div className="p-6">
                    {/* Package Header */}
                    <div className="mb-4">
                      <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">
                        {pkg.display_name || pkg.package_name || 'Delicious Food Package'}
                      </h3>
                      {pkg.description && (
                        <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                          {pkg.description}
                        </p>
                      )}
                    </div>
                    
                    {/* Enhanced Provider Info */}
                    {pkg.provider_id && (
                      <div className="flex items-center gap-3 mb-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-100">
                        <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center shadow-md">
                          <span className="text-white text-sm font-bold">
                            {pkg.provider_id.name?.charAt(0) || pkg.provider_id.business_name?.charAt(0) || 'R'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900 text-sm">
                            {pkg.provider_id.business_name || pkg.provider_id.name || 'Restaurant'}
                          </div>
                          <div className="flex items-center gap-3 mt-1">
                            {pkg.provider_id.location && (
                              <div className="flex items-center gap-1 text-xs text-gray-600">
                                <MapPinIcon className="w-3 h-3" />
                                {pkg.provider_id.location}
                              </div>
                            )}
                            {pkg.provider_id.cuisine_type && pkg.provider_id.cuisine_type.length > 0 && (
                              <div className="flex items-center gap-1 text-xs text-gray-600">
                                <span>•</span>
                                {pkg.provider_id.cuisine_type.slice(0, 2).join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Provider Rating */}
                        {pkg.provider_id.rating && (
                          <div className="flex items-center gap-1">
                            <StarIconSolid className="w-4 h-4 text-yellow-400" />
                            <span className="text-sm font-semibold text-gray-700">
                              {pkg.provider_id.rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Enhanced Package Items */}
                    {pkg.food_items && pkg.food_items.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <PhotoIcon className="w-4 h-4 text-orange-500" />
                          Package Includes:
                        </h4>
                        <div className="space-y-2">
                          {pkg.food_items.slice(0, 3).map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-2">
                                {item.item_id?.image_url && (
                                  <img 
                                    src={item.item_id.image_url} 
                                    alt={item.item_id.name}
                                    className="w-8 h-8 rounded-full object-cover"
                                    onError={(e) => e.target.style.display = 'none'}
                                  />
                                )}
                                <span className="text-sm text-gray-700 font-medium">
                                  {item.item_id?.name || 'Delicious Food Item'}
                                </span>
                              </div>
                              <span className="text-sm text-orange-600 font-semibold bg-orange-100 px-2 py-1 rounded-full">
                                x{item.quantity || 1}
                              </span>
                            </div>
                          ))}
                          {pkg.food_items.length > 3 && (
                            <div className="text-sm text-orange-600 font-medium text-center p-2 bg-orange-50 rounded-lg">
                              +{pkg.food_items.length - 3} more delicious items included
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Enhanced Pricing Section */}
                    <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-100">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          {pkg.discounted_price && pkg.total_price ? (
                            <div className="flex items-center gap-3">
                              <span className="text-lg line-through text-gray-500">
                                ${parseFloat(pkg.total_price).toFixed(2)}
                              </span>
                              <span className="text-2xl font-bold text-orange-600">
                                ${parseFloat(pkg.discounted_price).toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-2xl font-bold text-orange-600">
                              ${parseFloat(pkg.total_price || pkg.price || 0).toFixed(2)}
                            </span>
                          )}
                          <span className="text-xs text-gray-500 mt-1">
                            {pkg.serves_people ? `Serves ${pkg.serves_people} people` : 'Per package'}
                          </span>
                        </div>
                        {/* Savings Badge */}
                        {discount > 0 && (
                          <div className="text-right">
                            <div className="text-sm font-semibold text-green-600">
                              Save ${(parseFloat(pkg.total_price) - parseFloat(pkg.discounted_price)).toFixed(2)}
                            </div>
                            <div className="text-xs text-gray-500">You save {discount}%</div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Enhanced Action Buttons */}
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleViewDetails(pkg)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 border border-gray-200 rounded-lg hover:bg-gray-200 hover:text-gray-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Details
                      </button>
                      <button 
                        onClick={() => handleBookPackage(pkg)}
                        disabled={!pkg.is_available}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 ${
                          pkg.is_available 
                            ? 'text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 focus:ring-orange-300 shadow-md hover:shadow-lg' 
                            : 'text-gray-500 bg-gray-200 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingCartIcon className="w-4 h-4" />
                        {pkg.is_available ? 'Order Now' : 'Currently Unavailable'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button 
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Previous
              </button>
              
              <span className="text-sm text-gray-600 font-medium">
                Page {pagination.current_page} of {pagination.total_pages} • {pagination.total_items} packages
              </span>
              
              <button 
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.total_pages}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default FoodPackageList;