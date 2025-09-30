import React, { useState, useEffect } from 'react';
import {
  FunnelIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  StarIcon,
  ClockIcon,
  TagIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

const AdvancedFilters = ({ 
  onFiltersChange, 
  initialFilters = {}, 
  filterType = 'food', // 'food', 'packages', 'providers'
  className = '' 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    search_query: '',
    location: '',
    min_price: '',
    max_price: '',
    cuisine_type: '',
    dietary_restrictions: [],
    service_type: '',
    rating: '',
    sort_by: 'rating',
    sort_order: 'desc',
    category: '',
    preparation_time: '',
    is_available: true,
    ...initialFilters
  });

  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  useEffect(() => {
    // Count active filters
    const count = Object.entries(filters).reduce((acc, [key, value]) => {
      if (key === 'is_available') return acc; // Don't count default filters
      if (Array.isArray(value)) return acc + value.length;
      if (value && value !== '') return acc + 1;
      return acc;
    }, 0);
    setActiveFiltersCount(count);
  }, [filters]);

  useEffect(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleArrayFilterChange = (key, value, checked) => {
    setFilters(prev => ({
      ...prev,
      [key]: checked 
        ? [...prev[key], value]
        : prev[key].filter(item => item !== value)
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      search_query: '',
      location: '',
      min_price: '',
      max_price: '',
      cuisine_type: '',
      dietary_restrictions: [],
      service_type: '',
      rating: '',
      sort_by: 'rating',
      sort_order: 'desc',
      category: '',
      preparation_time: '',
      is_available: true
    });
  };

  const cuisineTypes = [
    'Italian', 'Chinese', 'Indian', 'Mexican', 'American', 'Japanese', 
    'Thai', 'French', 'Mediterranean', 'Sri Lankan', 'Korean', 'Vietnamese'
  ];

  const dietaryOptions = [
    'vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'nut_free', 'halal', 'kosher'
  ];

  const serviceTypes = [
    'delivery', 'pickup', 'dine_in', 'catering'
  ];

  const foodCategories = [
    'appetizer', 'main_course', 'dessert', 'beverage', 'snack'
  ];

  const priceRanges = [
    { label: '$', value: 'low', min: 0, max: 15 },
    { label: '$$', value: 'medium', min: 15, max: 30 },
    { label: '$$$', value: 'high', min: 30, max: 100 }
  ];

  return (
    <div className={`bg-white rounded-xl shadow-md border border-gray-200 ${className}`}>
      {/* Filter Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AdjustmentsHorizontalIcon className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
            {activeFiltersCount > 0 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                {activeFiltersCount} active
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-orange-600 hover:text-orange-700 font-medium"
              >
                Clear All
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-700"
            >
              <FunnelIcon className="w-4 h-4" />
              {isExpanded ? 'Hide' : 'Show'} Filters
            </button>
          </div>
        </div>
      </div>

      {/* Basic Filters - Always Visible */}
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${filterType}...`}
              value={filters.search_query}
              onChange={(e) => handleFilterChange('search_query', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Location */}
          <div className="relative">
            <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Location..."
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Sort */}
          <select
            value={`${filters.sort_by}-${filters.sort_order}`}
            onChange={(e) => {
              const [sort_by, sort_order] = e.target.value.split('-');
              handleFilterChange('sort_by', sort_by);
              handleFilterChange('sort_order', sort_order);
            }}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="rating-desc">Highest Rated</option>
            <option value="rating-asc">Lowest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="created_at-desc">Newest First</option>
            <option value="created_at-asc">Oldest First</option>
            {filterType === 'food' && (
              <option value="preparation_time-asc">Fastest Preparation</option>
            )}
          </select>
        </div>
      </div>

      {/* Advanced Filters - Expandable */}
      {isExpanded && (
        <div className="border-t border-gray-200 p-4 space-y-6">
          {/* Price Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Price Range</label>
            <div className="space-y-3">
              <div className="flex gap-3">
                {priceRanges.map((range) => (
                  <button
                    key={range.value}
                    onClick={() => {
                      handleFilterChange('min_price', range.min);
                      handleFilterChange('max_price', range.max);
                    }}
                    className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
                      filters.min_price === range.min && filters.max_price === range.max
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    placeholder="Min price"
                    value={filters.min_price}
                    onChange={(e) => handleFilterChange('min_price', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div className="relative flex-1">
                  <CurrencyDollarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="number"
                    placeholder="Max price"
                    value={filters.max_price}
                    onChange={(e) => handleFilterChange('max_price', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cuisine Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Cuisine Type</label>
            <select
              value={filters.cuisine_type}
              onChange={(e) => handleFilterChange('cuisine_type', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
            >
              <option value="">All Cuisines</option>
              {cuisineTypes.map((cuisine) => (
                <option key={cuisine} value={cuisine.toLowerCase()}>
                  {cuisine}
                </option>
              ))}
            </select>
          </div>

          {/* Food Category (for food items) */}
          {filterType === 'food' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Category</label>
              <div className="flex flex-wrap gap-2">
                {foodCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => handleFilterChange('category', 
                      filters.category === category ? '' : category
                    )}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      filters.category === category
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dietary Restrictions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Dietary Preferences</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {dietaryOptions.map((option) => (
                <label key={option} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.dietary_restrictions.includes(option)}
                    onChange={(e) => handleArrayFilterChange('dietary_restrictions', option, e.target.checked)}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    {option.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Service Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Service Type</label>
            <div className="flex flex-wrap gap-2">
              {serviceTypes.map((service) => (
                <button
                  key={service}
                  onClick={() => handleFilterChange('service_type', 
                    filters.service_type === service ? '' : service
                  )}
                  className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
                    filters.service_type === service
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {service.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </button>
              ))}
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Minimum Rating</label>
            <div className="flex gap-2">
              {[3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => handleFilterChange('rating', 
                    filters.rating === rating.toString() ? '' : rating.toString()
                  )}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg border font-medium transition-colors ${
                    filters.rating === rating.toString()
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <StarIcon className="w-4 h-4" />
                  {rating}+
                </button>
              ))}
            </div>
          </div>

          {/* Preparation Time (for food items) */}
          {filterType === 'food' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Max Preparation Time</label>
              <div className="flex gap-2">
                {[15, 30, 45, 60].map((time) => (
                  <button
                    key={time}
                    onClick={() => handleFilterChange('preparation_time', 
                      filters.preparation_time === time.toString() ? '' : time.toString()
                    )}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg border font-medium transition-colors ${
                      filters.preparation_time === time.toString()
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <ClockIcon className="w-4 h-4" />
                    {time}min
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;