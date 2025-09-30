import React, { useState, useRef, useEffect } from 'react';
import { 
  MagnifyingGlassIcon, 
  MapPinIcon, 
  CalendarDaysIcon,
  FunnelIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';
import { useAPI } from '../../hooks/useAPI';

const SearchBar = ({ onSearch, onFilterChange, initialFilters = {} }) => {
  const {
    // Use API hook for search suggestions
    suggestions,
    suggestionsLoading,
    getSearchSuggestions,
    clearSuggestions
  } = useAPI();
  
  const [searchQuery, setSearchQuery] = useState(initialFilters.search_query || '');
  const [location, setLocation] = useState(initialFilters.location || '');
  const [date, setDate] = useState(initialFilters.date || '');
  const [providerType, setProviderType] = useState(initialFilters.provider_type || 'all');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState(initialFilters.price_range || '');
  const [sortBy, setSortBy] = useState(initialFilters.sort_by || 'created_at');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const searchInputRef = useRef(null);
  const suggestionsRef = useRef(null);

  const providerTypes = [
    { value: 'all', label: 'All Providers' },
    { value: 'food_provider', label: 'Food & Dining' },
    { value: 'tour_guide', label: 'Tours & Guides' },
    { value: 'event_manager', label: 'Events' },
    { value: 'hotel_manager', label: 'Hotels' }
  ];

  const priceRanges = [
    { value: '', label: 'Any Price' },
    { value: 'low', label: 'Budget ($)' },
    { value: 'medium', label: 'Mid-range ($$)' },
    { value: 'high', label: 'Premium ($$$)' }
  ];

  const sortOptions = [
    { value: 'created_at', label: 'Newest First' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'name', label: 'Name A-Z' },
    { value: 'price', label: 'Price: Low to High' }
  ];

  // Fetch search suggestions - now uses API hook
  const fetchSuggestions = async (query) => {
    if (query.length < 2) {
      clearSuggestions();
      return;
    }

    try {
      // Use the getSearchSuggestions function from API hook
      await getSearchSuggestions(query, 'all');
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // Debounced suggestions fetch
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  // Handle suggestion selection
  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion.text);
    setShowSuggestions(false);
    if (suggestion.category && suggestion.category !== 'all') {
      setProviderType(suggestion.category);
    }
    // Clear suggestions after selection
    clearSuggestions();
    handleSearch();
  };

  // Handle search execution
  const handleSearch = () => {
    const filters = {
      search_query: searchQuery,
      location,
      date,
      provider_type: providerType,
      price_range: priceRange,
      sort_by: sortBy,
      sort_order: sortBy === 'price' ? 'asc' : 'desc'
    };

    onSearch(filters);
    setShowSuggestions(false);
    clearSuggestions();
  };

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    const filters = {
      search_query: searchQuery,
      location,
      date,
      provider_type: providerType,
      price_range: priceRange,
      sort_by: sortBy,
      [filterName]: value
    };

    // Update local state
    switch (filterName) {
      case 'provider_type':
        setProviderType(value);
        break;
      case 'location':
        setLocation(value);
        break;
      case 'date':
        setDate(value);
        break;
      case 'price_range':
        setPriceRange(value);
        break;
      case 'sort_by':
        setSortBy(value);
        break;
    }

    onFilterChange(filters);
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        !searchInputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setLocation('');
    setDate('');
    setProviderType('all');
    setPriceRange('');
    setSortBy('created_at');
    clearSuggestions();
    
    const emptyFilters = {
      search_query: '',
      location: '',
      date: '',
      provider_type: 'all',
      price_range: '',
      sort_by: 'created_at',
      sort_order: 'desc'
    };
    
    onSearch(emptyFilters);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      {/* Main Search Bar */}
      <div className="flex flex-col lg:flex-row gap-4 mb-4">
        {/* Search Input */}
        <div className="flex-1 relative">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search for food, tours, events, hotels..."
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyPress={handleKeyPress}
              onFocus={() => setShowSuggestions(true)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          
          {/* Search Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 max-h-60 overflow-y-auto"
            >
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <MagnifyingGlassIcon className="h-4 w-4 text-gray-400 mr-3" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">
                      {suggestion.text}
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {suggestion.type} • {suggestion.category?.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Provider Type Filter */}
        <div className="w-full lg:w-48">
          <select
            value={providerType}
            onChange={(e) => handleFilterChange('provider_type', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            {providerTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Location Input */}
        <div className="w-full lg:w-48 relative">
          <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Date Input */}
        <div className="w-full lg:w-48 relative">
          <CalendarDaysIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <input
            type="date"
            value={date}
            onChange={(e) => handleFilterChange('date', e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          className="bg-orange-500 text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium whitespace-nowrap"
        >
          Search
        </button>
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <FunnelIcon className="h-5 w-5 mr-2" />
          More Filters
        </button>

        {/* Clear Filters */}
        {(searchQuery || location || date || providerType !== 'all' || priceRange || sortBy !== 'created_at') && (
          <button
            onClick={clearFilters}
            className="flex items-center text-gray-500 hover:text-gray-700 transition-colors text-sm"
          >
            <XMarkIcon className="h-4 w-4 mr-1" />
            Clear All
          </button>
        )}
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range
              </label>
              <select
                value={priceRange}
                onChange={(e) => handleFilterChange('price_range', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {priceRanges.map((range) => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;