import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Calendar, Star, Filter } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SearchBar } from '@/components/ui/SearchBar';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';

const PROVIDER_TYPES = [
  { value: 'tour-guides', label: 'Tour Guides' },
  { value: 'events', label: 'Events' },
  { value: 'hotels', label: 'Hotels' },
  { value: 'food-providers', label: 'Food Providers' },
];

const SORT_OPTIONS = [
  { value: 'rating_desc', label: 'Highest Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest First' },
];

export const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    type: searchParams.get('type') || 'tour-guides',
    location: searchParams.get('location') || '',
    from: searchParams.get('from') || '',
    to: searchParams.get('to') || '',
    sort: searchParams.get('sort') || 'rating_desc',
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    performSearch();
  }, [searchParams]);

  const performSearch = async () => {
    try {
      setLoading(true);
      const params = {
        page: searchParams.get('page') || 1,
        limit: 12,
        location: filters.location,
        from: filters.from,
        to: filters.to,
        sort: filters.sort,
        q: filters.query,
      };

      const endpoint = `/api/v1/search/${filters.type}`;
      const response = await apiClient.get(endpoint, params);
      const data = response.data;

      setResults(data.data || []);
      setPagination({
        page: data.pagination?.page || 1,
        limit: data.pagination?.limit || 12,
        total: data.pagination?.total || 0,
        totalPages: data.pagination?.totalPages || 0,
      });
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const updateSearchParams = (newFilters) => {
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key]) {
        params.set(key, newFilters[key]);
      }
    });
    setSearchParams(params);
  };

  const handleSearch = (query) => {
    const newFilters = { ...filters, query };
    setFilters(newFilters);
    updateSearchParams(newFilters);
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    updateSearchParams(newFilters);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page);
    setSearchParams(params);
  };

  const ResultCard = ({ item }) => (
    <Card hover className="h-full">
      <div className="flex flex-col h-full">
        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.title || item.name}
            className="w-full h-48 object-cover rounded-t-lg"
          />
        )}
        
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold text-gray-900 mb-2 truncate">
            {item.title || item.name}
          </h3>
          
          {item.location && (
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <MapPin className="h-4 w-4 mr-1" />
              {item.location}
            </div>
          )}
          
          {item.rating && (
            <div className="flex items-center mb-2">
              <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
              <span className="text-sm font-medium">{item.rating}</span>
              <span className="text-sm text-gray-500 ml-1">
                ({item.review_count || 0} reviews)
              </span>
            </div>
          )}
          
          <p className="text-sm text-gray-600 mb-4 flex-1 line-clamp-3">
            {item.description || item.bio}
          </p>
          
          <div className="flex items-center justify-between">
            {item.price && (
              <span className="font-semibold text-primary-600">
                ${item.price}
                {filters.type === 'hotels' && '/night'}
                {filters.type === 'tour-guides' && '/hour'}
              </span>
            )}
            <Button size="sm">View Details</Button>
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Search & Discover</h1>
          
          {/* Search Bar */}
          <div className="mb-4">
            <SearchBar
              placeholder={`Search ${filters.type.replace('-', ' ')}...`}
              onSearch={handleSearch}
              onClear={() => handleSearch('')}
              className="max-w-2xl"
            />
          </div>

          {/* Provider Type Tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            {PROVIDER_TYPES.map(type => (
              <button
                key={type.value}
                onClick={() => handleFilterChange('type', type.value)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filters.type === type.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          {/* Filters Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="mb-4"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>

          {/* Filters Panel */}
          {showFilters && (
            <Card className="mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    placeholder="Enter location"
                    className="form-input"
                  />
                </div>

                <DateRangePicker
                  startDate={filters.from}
                  endDate={filters.to}
                  onStartDateChange={(date) => handleFilterChange('from', date)}
                  onEndDateChange={(date) => handleFilterChange('to', date)}
                />

                <div>
                  <label className="form-label">Sort By</label>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                    className="form-input"
                  >
                    {SORT_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                {pagination.total > 0 && (
                  <>
                    Showing {((pagination.page - 1) * pagination.limit) + 1}-
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
                  </>
                )}
              </p>
            </div>

            {/* Results Grid */}
            {results.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                  {results.map((item) => (
                    <ResultCard key={item._id} item={item} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                    total={pagination.total}
                    limit={pagination.limit}
                  />
                )}
              </>
            ) : (
              <EmptyState
                icon={Search}
                title="No results found"
                description="Try adjusting your search criteria or filters to find what you're looking for."
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};