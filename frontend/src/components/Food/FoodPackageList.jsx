import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { foodPackageAPI } from '../../services/api';
import { getUnsplashImage, getCategoryIcon } from '../../utils/imageUtils';
import {
  StarIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import Alert from '../common/Alert';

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

  const fetchPackages = async (page = 1) => {
    try {
      setLoading(true);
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
        setPackages(response.data.packages);
        setPagination(response.data.pagination);
      } else {
        setAlert({ type: 'error', message: 'Failed to load food packages' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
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

      {/* Package Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      ) : packages.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Food Packages Found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or check back later for new packages.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {packages.map((pkg) => {
              const packageImage = getUnsplashImage('food', 400, 300, 'food-package');
              const discount = pkg.discounted_price ? 
                Math.round(((pkg.total_price - pkg.discounted_price) / pkg.total_price) * 100) : 0;
              
              return (
                <div key={pkg._id} className="card-enhanced group">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={pkg.image_url || packageImage}
                      alt={pkg.display_name}
                      className="card-image group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = packageImage;
                      }}
                    />
                    
                    {/* Discount Badge */}
                    {discount > 0 && (
                      <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-red-500 text-white shadow-lg">
                          {discount}% OFF
                        </span>
                      </div>
                    )}

                    {/* Availability Badge */}
                    <div className="absolute top-4 right-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-lg ${
                        pkg.is_available 
                          ? 'bg-green-500/90 text-white' 
                          : 'bg-red-500/90 text-white'
                      }`}>
                        {pkg.is_available ? '✓ Available' : '✗ Unavailable'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="card-padding">
                    <div className="mb-4">
                      <h3 className="heading-tertiary text-gray-900 mb-1">
                        {pkg.display_name || pkg.package_name}
                      </h3>
                      <p className="text-small text-gray-600">
                        {pkg.package_name !== pkg.display_name ? pkg.package_name : 'Delicious meal package'}
                      </p>
                    </div>
                    
                    {/* Provider Info */}
                    {pkg.provider_id && (
                      <div className="flex items-center gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {pkg.provider_id.name?.charAt(0) || 'R'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 text-sm">
                            {pkg.provider_id.name}
                          </div>
                          {pkg.provider_id.location && (
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <MapPinIcon className="w-3 h-3" />
                              {pkg.provider_id.location}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Package Items */}
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2">Package Includes:</h4>
                      <div className="space-y-1">
                        {pkg.food_items?.slice(0, 3).map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-gray-700">
                              {item.item_id?.name || 'Food Item'}
                            </span>
                            <span className="text-gray-500 font-medium">x{item.quantity}</span>
                          </div>
                        ))}
                        {pkg.food_items?.length > 3 && (
                          <div className="text-xs text-orange-600 font-medium">
                            +{pkg.food_items.length - 3} more items
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between">
                        {pkg.discounted_price ? (
                          <div className="flex items-center gap-2">
                            <span className="text-lg line-through text-gray-400">
                              ${parseFloat(pkg.total_price).toFixed(2)}
                            </span>
                            <span className="text-2xl font-bold text-orange-600">
                              ${parseFloat(pkg.discounted_price).toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-2xl font-bold text-orange-600">
                            ${parseFloat(pkg.total_price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleViewDetails(pkg)}
                        className="btn-secondary flex-1 text-sm font-semibold flex items-center justify-center gap-2"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Details
                      </button>
                      <button 
                        onClick={() => handleBookPackage(pkg)}
                        disabled={!pkg.is_available}
                        className="btn-primary flex-1 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShoppingCartIcon className="w-4 h-4" />
                        {pkg.is_available ? 'Book Package' : 'Unavailable'}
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