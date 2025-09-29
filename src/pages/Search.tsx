import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Calendar, Users, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import DateRangePicker from '@/components/ui/DateRangePicker';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [startDate, setStartDate] = useState(searchParams.get('from') || '');
  const [endDate, setEndDate] = useState(searchParams.get('to') || '');
  const [providerType, setProviderType] = useState(searchParams.get('provider') || '');
  const [results, setResults] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(1);

  const providerOptions = [
    { value: '', label: 'All Providers' },
    { value: 'tour_guide', label: 'Tour Guides' },
    { value: 'hotel_manager', label: 'Hotels' },
    { value: 'event_manager', label: 'Events' },
    { value: 'food_provider', label: 'Restaurants' },
  ];

  const handleSearch = () => {
    setLoading(true);
    
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (startDate) params.set('from', startDate);
    if (endDate) params.set('to', endDate);
    if (providerType) params.set('provider', providerType);
    params.set('page', currentPage.toString());
    
    setSearchParams(params);
    
    // Simulate API call
    setTimeout(() => {
      setResults([]);
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    if (searchParams.toString()) {
      handleSearch();
    }
  }, [searchParams, currentPage]);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Search Results</h1>
        <p className="mt-2 text-gray-600">
          Find the perfect experience for your Sri Lankan adventure
        </p>
      </div>

      {/* Search Filters */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Search Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              label="Location"
              placeholder="Enter location..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
            
            <Select
              label="Provider Type"
              options={providerOptions}
              value={providerType}
              onValueChange={setProviderType}
            />
            
            <div className="md:col-span-2">
              <DateRangePicker
                label="Date Range"
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
              />
            </div>
          </div>
          
          <Button onClick={handleSearch} loading={loading}>
            Search
          </Button>
        </CardContent>
      </Card>

      {/* Active Filters */}
      {(location || startDate || endDate || providerType) && (
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-sm font-medium text-gray-700">Active filters:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {location && (
              <Badge variant="info">
                <MapPin className="h-3 w-3 mr-1" />
                {location}
              </Badge>
            )}
            {(startDate || endDate) && (
              <Badge variant="info">
                <Calendar className="h-3 w-3 mr-1" />
                {startDate} - {endDate}
              </Badge>
            )}
            {providerType && (
              <Badge variant="info">
                <Users className="h-3 w-3 mr-1" />
                {providerOptions.find(p => p.value === providerType)?.label}
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLocation('');
                setStartDate('');
                setEndDate('');
                setProviderType('');
                setSearchParams({});
                setResults([]);
              }}
            >
              Clear All
            </Button>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          title="No results found"
          description="Try adjusting your search filters to find what you're looking for."
          action={
            <Button onClick={() => {
              setLocation('');
              setStartDate('');
              setEndDate('');
              setProviderType('');
              setSearchParams({});
            }}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map((_, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <p>Search result {index + 1}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                showInfo
                totalItems={results.length}
                itemsPerPage={12}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Search;