import React, { useState, useEffect } from 'react';
import { filterBookings, sortBookings, exportBookingsToCSV, downloadCSV } from '../../utils/bookingHelpers';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  XMarkIcon,
  CalendarDaysIcon,
  CurrencyDollarIcon,
  UserIcon,
  AdjustmentsHorizontalIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';

/**
 * Advanced Booking Filters Component
 * 
 * Features:
 * - Advanced search with multiple criteria
 * - Date range filtering
 * - Price range filtering
 * - Status and type filtering
 * - Sorting options
 * - Export functionality
 * - Filter presets
 * - Real-time filtering
 */
const AdvancedBookingFilters = ({
  bookings = [],
  onFilteredBookingsChange,
  userRole = 'tourist',
  showExport = true,
  showPresets = true
}) => {
  // Filter state
  const [filters, setFilters] = useState({
    searchTerm: '',
    status: 'all',
    providerType: 'all',
    dateRange: 'all',
    customDateStart: '',
    customDateEnd: '',
    priceMin: '',
    priceMax: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });

  // UI state
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);
  const [filteredBookings, setFilteredBookings] = useState(bookings);

  // Filter presets
  const filterPresets = {
    all: {
      name: 'All Bookings',
      filters: {
        status: 'all',
        dateRange: 'all',
        providerType: 'all'
      }
    },
    pending: {
      name: 'Pending Review',
      filters: {
        status: 'pending',
        dateRange: 'all',
        sortBy: 'createdAt',
        sortOrder: 'desc'
      }
    },
    upcoming: {
      name: 'Upcoming Bookings',
      filters: {
        status: 'approved',
        dateRange: 'upcoming',
        sortBy: 'booking_date',
        sortOrder: 'asc'
      }
    },
    thisWeek: {
      name: 'This Week',
      filters: {
        dateRange: 'week',
        sortBy: 'booking_date',
        sortOrder: 'asc'
      }
    },
    highValue: {
      name: 'High Value',
      filters: {
        priceMin: '500',
        sortBy: 'final_price',
        sortOrder: 'desc'
      }
    },
    recent: {
      name: 'Recently Created',
      filters: {
        dateRange: 'week',
        sortBy: 'createdAt',
        sortOrder: 'desc'
      }
    }
  };

  // Apply filters whenever filters or bookings change
  useEffect(() => {
    applyFilters();
  }, [filters, bookings]);

  // Count active filters
  useEffect(() => {
    const count = Object.entries(filters).filter(([key, value]) => {
      if (key === 'sortBy' || key === 'sortOrder') return false;
      if (key === 'searchTerm') return value.trim() !== '';
      if (key === 'customDateStart' || key === 'customDateEnd') return value !== '';
      if (key === 'priceMin' || key === 'priceMax') return value !== '';
      return value !== 'all' && value !== '';
    }).length;
    
    setActiveFiltersCount(count);
  }, [filters]);

  // Apply all filters and sorting
  const applyFilters = () => {
    let filtered = [...bookings];

    // Apply search filter
    if (filters.searchTerm.trim()) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(booking => 
        booking.tourist_id?.name?.toLowerCase().includes(searchLower) ||
        booking.contact_name?.toLowerCase().includes(searchLower) ||
        booking.contact_email?.toLowerCase().includes(searchLower) ||
        booking.contact_phone?.includes(searchLower) ||
        booking.location?.toLowerCase().includes(searchLower) ||
        booking.booking_reference?.toLowerCase().includes(searchLower) ||
        booking.provider_id?.name?.toLowerCase().includes(searchLower) ||
        booking.special_requests?.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(booking => booking.status === filters.status);
    }

    // Apply provider type filter
    if (filters.providerType !== 'all') {
      filtered = filtered.filter(booking => booking.provider_type === filters.providerType);
    }

    // Apply date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let startDate = new Date();
      let endDate = new Date();

      switch (filters.dateRange) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          endDate.setHours(23, 59, 59, 999);
          break;
        case 'week':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(now.getMonth() - 1);
          break;
        case 'upcoming':
          startDate = now;
          endDate = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
          break;
        case 'custom':
          if (filters.customDateStart) startDate = new Date(filters.customDateStart);
          if (filters.customDateEnd) endDate = new Date(filters.customDateEnd);
          break;
      }

      if (filters.dateRange !== 'custom' || (filters.customDateStart || filters.customDateEnd)) {
        filtered = filtered.filter(booking => {
          const bookingDate = new Date(booking.booking_date);
          return bookingDate >= startDate && bookingDate <= endDate;
        });
      }
    }

    // Apply price range filter
    if (filters.priceMin || filters.priceMax) {
      filtered = filtered.filter(booking => {
        const price = booking.final_price || booking.estimated_price || 0;
        const min = parseFloat(filters.priceMin) || 0;
        const max = parseFloat(filters.priceMax) || Infinity;
        return price >= min && price <= max;
      });
    }

    // Apply sorting
    filtered = sortBookings(filtered, filters.sortBy, filters.sortOrder);

    setFilteredBookings(filtered);
    
    if (onFilteredBookingsChange) {
      onFilteredBookingsChange(filtered);
    }
  };

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Apply preset filter
  const applyPreset = (presetKey) => {
    const preset = filterPresets[presetKey];
    if (preset) {
      setFilters(prev => ({
        ...prev,
        ...preset.filters
      }));
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setFilters({
      searchTerm: '',
      status: 'all',
      providerType: 'all',
      dateRange: 'all',
      customDateStart: '',
      customDateEnd: '',
      priceMin: '',
      priceMax: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
  };

  // Export filtered bookings
  const handleExport = () => {
    const csvContent = exportBookingsToCSV(filteredBookings, userRole);
    const filename = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
    downloadCSV(csvContent, filename);
  };

  // Get provider type options
  const getProviderTypeOptions = () => {
    const types = [...new Set(bookings.map(b => b.provider_type).filter(Boolean))];
    return types.map(type => ({
      value: type,
      label: type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Main Filter Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings by customer, email, phone, location, or booking reference..."
              value={filters.searchTerm}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2">
            {/* Status Filter */}
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="confirmed">Confirmed</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`flex items-center px-3 py-2 border rounded-lg transition-colors ${
                showAdvancedFilters || activeFiltersCount > 0
                  ? 'border-orange-500 bg-orange-50 text-orange-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <AdjustmentsHorizontalIcon className="w-4 h-4 mr-2" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-2 bg-orange-500 text-white text-xs rounded-full px-2 py-0.5">
                  {activeFiltersCount}
                </span>
              )}
              {showAdvancedFilters ? (
                <ChevronUpIcon className="w-4 h-4 ml-2" />
              ) : (
                <ChevronDownIcon className="w-4 h-4 ml-2" />
              )}
            </button>

            {/* Export Button */}
            {showExport && (
              <button
                onClick={handleExport}
                className="flex items-center px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
              >
                <ArrowDownTrayIcon className="w-4 h-4 mr-2" />
                Export
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Presets */}
      {showPresets && (
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-sm font-medium text-gray-700 whitespace-nowrap">Quick Filters:</span>
            {Object.entries(filterPresets).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-full hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Provider Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Service Type
              </label>
              <select
                value={filters.providerType}
                onChange={(e) => handleFilterChange('providerType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Types</option>
                {getProviderTypeOptions().map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <select
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="upcoming">Upcoming</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="createdAt">Date Created</option>
                <option value="booking_date">Booking Date</option>
                <option value="tourist_name">Customer Name</option>
                <option value="provider_name">Provider Name</option>
                <option value="status_priority">Status Priority</option>
                <option value="final_price">Price</option>
                <option value="number_of_people">Group Size</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort Order
              </label>
              <select
                value={filters.sortOrder}
                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>
          </div>

          {/* Custom Date Range */}
          {filters.dateRange === 'custom' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={filters.customDateStart}
                  onChange={(e) => handleFilterChange('customDateStart', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  value={filters.customDateEnd}
                  onChange={(e) => handleFilterChange('customDateEnd', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Price Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Min Price ($)
              </label>
              <input
                type="number"
                value={filters.priceMin}
                onChange={(e) => handleFilterChange('priceMin', e.target.value)}
                placeholder="0"
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Price ($)
              </label>
              <input
                type="number"
                value={filters.priceMax}
                onChange={(e) => handleFilterChange('priceMax', e.target.value)}
                placeholder="No limit"
                min="0"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={clearAllFilters}
                className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                <XMarkIcon className="w-4 h-4 mr-2" />
                Clear all filters ({activeFiltersCount})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results Summary */}
      <div className="px-4 py-3 bg-gray-50 text-sm text-gray-600">
        Showing {filteredBookings.length} of {bookings.length} bookings
        {activeFiltersCount > 0 && (
          <span className="ml-2 text-orange-600 font-medium">
            ({activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} applied)
          </span>
        )}
      </div>
    </div>
  );
};

export default AdvancedBookingFilters;