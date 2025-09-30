import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import SearchBar from '../../components/Search/SearchBar';
import ProviderCard from '../../components/Cards/ProviderCard';
import Pagination from '../../components/common/Pagination';
import { useAPI } from '../../hooks/useAPI';

const ProviderListingPage = () => {
  const { provider_type } = useParams();
  const navigate = useNavigate();

  const {
    providers,
    searchLoading,
    searchError,
    searchPagination,
    searchProviders,
    clearError,
  } = useAPI();

  const [filters, setFilters] = useState({
    provider_type: provider_type || 'all',
    location: '',
    rating: '',
    search_query: '',
    sort_by: 'rating',
    sort_order: 'desc',
  });

  useEffect(() => {
    fetchProviders(filters, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider_type]);

  const fetchProviders = async (filterParams = filters, page = 1) => {
    await searchProviders(filterParams, page);
  };

  const handleSearch = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
    fetchProviders({ ...filters, ...newFilters }, 1);
  };

  const handlePageChange = (page) => {
    fetchProviders(filters, page);
  };

  const handleViewDetails = (provider) => {
    navigate(`/providers/${provider_type}/${provider.id}`);
  };

  const handleBook = (provider) => {
    navigate(`/booking/${provider_type}/${provider.id}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6 capitalize">
          {provider_type.replace('_', ' ')}s in Sri Lanka
        </h1>

        {/* SearchBar reuse */}
        <SearchBar
          onSearch={handleSearch}
          initialFilters={filters}
          hideProviderType
        />

        {/* Results */}
        {searchError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="text-red-600 text-sm">Error: {searchError}</div>
              <button
                onClick={() => clearError('search')}
                className="ml-auto text-red-600 hover:text-red-800"
              >
                &times;
              </button>
            </div>
          </div>
        )}

        {searchLoading ? (
          <p>Loading...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
              {providers.map((provider) => (
                <div key={provider.id} className="flex flex-col">
                  <ProviderCard provider={provider} onClick={handleViewDetails} />
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => handleViewDetails(provider)}
                      className="flex-1 bg-white border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-100 text-sm"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleBook(provider)}
                      className="flex-1 bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 text-sm"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <Pagination
              currentPage={searchPagination.currentPage}
              totalPages={searchPagination.totalPages}
              totalCount={searchPagination.totalCount}
              pageSize={searchPagination.pageSize}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ProviderListingPage;