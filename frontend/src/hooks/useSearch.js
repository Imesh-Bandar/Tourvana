/**
 * useSearch Hook - Search and Provider Management
 * 
 * This hook handles all search-related operations including:
 * - Provider search with filters
 * - Category browsing
 * - Search suggestions
 * - Pagination
 * - Provider details
 * 
 * HOW TO ADD NEW SEARCH FUNCTIONS:
 * 1. Add the function inside the hook
 * 2. Use try-catch for error handling
 * 3. Set loading states appropriately
 * 4. Update relevant state (results, pagination, etc.)
 * 5. Return the function in the return object
 * 6. Update JSDoc comments
 */

import { useState, useCallback, useEffect } from 'react';
import { searchAPI } from '../services/api';

/**
 * Custom hook for search and provider management
 * @returns {Object} Search state and functions
 */
export const useSearch = () => {
  // State management for search functionality
  const [providers, setProviders] = useState([]); // Array of provider results
  const [loading, setLoading] = useState(false); // Loading state for search operations
  const [error, setError] = useState(null); // Error state for search operations
  const [suggestions, setSuggestions] = useState([]); // Search suggestions for autocomplete
  const [suggestionsLoading, setSuggestionsLoading] = useState(false); // Loading state for suggestions
  
  // Pagination state
  const [pagination, setPagination] = useState({
    currentPage: 1,     // Current page number
    totalPages: 1,      // Total number of pages
    totalCount: 0,      // Total number of results
    pageSize: 12,       // Number of results per page
    hasNextPage: false, // Whether there's a next page
    hasPrevPage: false  // Whether there's a previous page
  });
  
  // Current search filters
  const [currentFilters, setCurrentFilters] = useState({
    provider_type: 'all',  // Type of provider to search for
    location: '',          // Location filter
    date: '',             // Date filter
    search_query: '',     // Text search query
    price_range: '',      // Price range filter
    sort_by: 'created_at', // Sort field
    sort_order: 'desc'    // Sort order
  });

  /**
   * Clear any existing errors
   * Used before starting new operations
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Search providers with filters and pagination
   * @param {Object} filters - Search filters object
   * @param {number} page - Page number (default: 1)
   * @returns {Promise<Object>} Search results
   */
  const searchProviders = useCallback(async (filters = currentFilters, page = 1) => {
    try {
      // Clear any previous errors
      clearError();
      // Set loading state to true
      setLoading(true);
      
      // Prepare search parameters
      const searchParams = {
        ...filters,
        page: page.toString(),
        limit: pagination.pageSize.toString()
      };
      
      // Call the search API
      const response = await searchAPI.searchProviders(searchParams);
      
      if (response.success) {
        // Update providers state with results
        setProviders(response.data.providers);
        
        // Update pagination state
        setPagination({
          currentPage: response.data.pagination.currentPage,
          totalPages: response.data.pagination.totalPages,
          totalCount: response.data.pagination.totalCount,
          pageSize: response.data.pagination.pageSize,
          hasNextPage: response.data.pagination.hasNextPage,
          hasPrevPage: response.data.pagination.hasPrevPage
        });
        
        // Update current filters
        setCurrentFilters(filters);
        
        // Return the results for immediate use if needed
        return response.data;
      } else {
        // Handle API error response
        throw new Error(response.message || 'Search failed');
      }
    } catch (err) {
      // Set error state
      setError(err.message);
      // Clear providers on error
      setProviders([]);
      return null;
    } finally {
      // Always set loading to false when done
      setLoading(false);
    }
  }, [currentFilters, pagination.pageSize, clearError]);

  /**
   * Get providers by category
   * @param {string} category - Provider category (food_provider, tour_guide, etc.)
   * @param {Object} options - Additional options (featured, limit)
   * @returns {Promise<Array>} Category providers
   */
  const getProvidersByCategory = useCallback(async (category, options = {}) => {
    try {
      clearError();
      setLoading(true);
      
      // Call the category API
      const response = await searchAPI.getProvidersByCategory(category, options);
      
      if (response.success) {
        // Return the providers array
        return response.data.providers;
      } else {
        throw new Error(response.message || 'Failed to get category providers');
      }
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Get provider details by ID
   * @param {string} providerId - Provider ID
   * @returns {Promise<Object>} Provider details
   */
  const getProviderDetails = useCallback(async (providerId) => {
    try {
      clearError();
      setLoading(true);
      
      // Call the provider details API
      const response = await searchAPI.getProviderDetails(providerId);
      
      if (response.success) {
        // Return the provider details
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get provider details');
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Get search suggestions for autocomplete
   * @param {string} query - Search query
   * @param {string} type - Type of suggestions (default: 'all')
   * @returns {Promise<Array>} Search suggestions
   */
  const getSearchSuggestions = useCallback(async (query, type = 'all') => {
    try {
      // Don't search for very short queries
      if (!query || query.length < 2) {
        setSuggestions([]);
        return [];
      }
      
      // Set suggestions loading state
      setSuggestionsLoading(true);
      
      // Call the suggestions API
      const response = await searchAPI.getSearchSuggestions(query, type);
      
      if (response.success) {
        // Update suggestions state
        setSuggestions(response.data.suggestions);
        return response.data.suggestions;
      } else {
        // Clear suggestions on error
        setSuggestions([]);
        return [];
      }
    } catch (err) {
      // Don't set main error for suggestions, just clear them
      setSuggestions([]);
      return [];
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  /**
   * Clear search suggestions
   * Used when hiding the suggestions dropdown
   */
  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
  }, []);

  /**
   * Go to specific page
   * @param {number} page - Page number
   */
  const goToPage = useCallback(async (page) => {
    // Validate page number
    if (page < 1 || page > pagination.totalPages) {
      return;
    }
    
    // Search with current filters but new page
    await searchProviders(currentFilters, page);
  }, [searchProviders, currentFilters, pagination.totalPages]);

  /**
   * Go to next page
   */
  const nextPage = useCallback(async () => {
    if (pagination.hasNextPage) {
      await goToPage(pagination.currentPage + 1);
    }
  }, [goToPage, pagination.hasNextPage, pagination.currentPage]);

  /**
   * Go to previous page
   */
  const prevPage = useCallback(async () => {
    if (pagination.hasPrevPage) {
      await goToPage(pagination.currentPage - 1);
    }
  }, [goToPage, pagination.hasPrevPage, pagination.currentPage]);

  /**
   * Reset search to initial state
   */
  const resetSearch = useCallback(() => {
    setProviders([]);
    setSuggestions([]);
    setError(null);
    setPagination({
      currentPage: 1,
      totalPages: 1,
      totalCount: 0,
      pageSize: 12,
      hasNextPage: false,
      hasPrevPage: false
    });
    setCurrentFilters({
      provider_type: 'all',
      location: '',
      date: '',
      search_query: '',
      price_range: '',
      sort_by: 'created_at',
      sort_order: 'desc'
    });
  }, []);

  /**
   * Update page size and refresh search
   * @param {number} newPageSize - New page size
   */
  const updatePageSize = useCallback(async (newPageSize) => {
    // Update pagination state
    setPagination(prev => ({
      ...prev,
      pageSize: newPageSize
    }));
    
    // Refresh search with new page size
    await searchProviders(currentFilters, 1);
  }, [searchProviders, currentFilters]);

  // Return all the state and functions for use in components
  return {
    // State
    providers,           // Array of search results
    loading,            // Main loading state
    error,              // Error state
    suggestions,        // Search suggestions array
    suggestionsLoading, // Suggestions loading state
    pagination,         // Pagination state object
    currentFilters,     // Current search filters
    
    // Functions
    searchProviders,        // Main search function
    getProvidersByCategory, // Get providers by category
    getProviderDetails,     // Get provider details
    getSearchSuggestions,   // Get search suggestions
    clearSuggestions,       // Clear suggestions
    goToPage,              // Go to specific page
    nextPage,              // Go to next page
    prevPage,              // Go to previous page
    resetSearch,           // Reset search state
    updatePageSize,        // Update page size
    clearError,            // Clear error function
  };
};

/**
 * HOW TO USE THIS HOOK IN A COMPONENT:
 * 
 * import { useSearch } from '../hooks/useSearch';
 * 
 * function SearchComponent() {
 *   const { 
 *     providers, 
 *     loading, 
 *     error, 
 *     searchProviders, 
 *     pagination,
 *     nextPage,
 *     prevPage 
 *   } = useSearch();
 *   
 *   const handleSearch = async (filters) => {
 *     await searchProviders(filters);
 *   };
 *   
 *   return (
 *     <div>
 *       {error && <div className="error">{error}</div>}
 *       {loading ? (
 *         <div>Loading...</div>
 *       ) : (
 *         <div>
 *           {providers.map(provider => (
 *             <div key={provider.id}>{provider.name}</div>
 *           ))}
 *           <button onClick={prevPage} disabled={!pagination.hasPrevPage}>
 *             Previous
 *           </button>
 *           <button onClick={nextPage} disabled={!pagination.hasNextPage}>
 *             Next
 *           </button>
 *         </div>
 *       )}
 *     </div>
 *   );
 * }
 * 
 * HOW TO ADD A NEW FUNCTION (e.g., saveSearchFilters):
 * 
 * 1. Add the function inside useSearch:
 *    const saveSearchFilters = useCallback(async (filters, name) => {
 *      try {
 *        clearError();
 *        setLoading(true);
 *        // Save filters to localStorage or API
 *        localStorage.setItem(`saved_search_${name}`, JSON.stringify(filters));
 *        return true;
 *      } catch (err) {
 *        setError(err.message);
 *        return false;
 *      } finally {
 *        setLoading(false);
 *      }
 *    }, [clearError]);
 * 
 * 2. Add it to the return object:
 *    return {
 *      // ... existing returns
 *      saveSearchFilters,  // Add new function here
 *    };
 * 
 * 3. Use it in components:
 *    const { saveSearchFilters } = useSearch();
 *    const handleSaveSearch = async () => {
 *      const success = await saveSearchFilters(currentFilters, 'my_search');
 *      if (success) {
 *        alert('Search saved!');
 *      }
 *    };
 */

export default useSearch;