/**
 * ========================================
 * USE BOOKINGS HOOK - Booking Management
 * ========================================
 * 
 * Advanced hook for managing all types of bookings with:
 * - Smart caching (saves data for 5 minutes)
 * - Automatic refresh option
 * - Performance optimizations
 * - Role-based booking management
 * - Memory leak prevention
 * 
 * SUPPORTS ALL BOOKING TYPES:
 * - General service bookings
 * - Food orders
 * - Event bookings
 * - Hotel reservations
 * 
 * HOW TO USE:
 * const { bookings, loading, refreshBookings } = useBookings('tourist', true);
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

/**
 * Custom hook for managing bookings with caching and performance optimizations
 * @param {string} userRole - User role (tourist, food_provider, event_manager, hotel_manager, tour_guide)
 * @param {boolean} autoRefresh - Enable automatic refresh every 5 minutes
 * @returns {Object} Bookings data and management functions
 */
export const useBookings = (userRole = 'tourist', autoRefresh = false) => {
  // =================================================================
  // STATE MANAGEMENT
  // =================================================================
  
  // Bookings organized by type
  const [bookings, setBookings] = useState({
    general: [],    // Regular service bookings
    food: [],       // Food orders
    events: [],     // Event tickets
    hotels: []      // Hotel reservations
  });
  
  const [loading, setLoading] = useState(true);      // Loading state
  const [error, setError] = useState(null);          // Error messages
  const [lastFetch, setLastFetch] = useState(null);  // Last fetch timestamp for caching
  
  // Cache duration in milliseconds (5 minutes)
  // Bookings stay fresh for 5 minutes before refetching
  const CACHE_DURATION = 5 * 60 * 1000;
  
  // Ref to track if component is mounted (prevents memory leaks)
  const isMountedRef = useRef(true);
  
  // Ref to store abort controller for cancelling requests
  // This prevents errors when component unmounts during API calls
  const abortControllerRef = useRef(null);

  /**
   * Cleanup function
   * Runs when component unmounts to prevent memory leaks
   */
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      
      // Cancel any ongoing API requests when component unmounts
      // This prevents "Can't perform state update on unmounted component" errors
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  /**
   * Fetch Bookings Function
   * Main function that fetches all bookings based on user role
   * 
   * @param {boolean} force - Force refresh even if cache is valid
   * @returns {Promise<void>}
   * 
   * CACHING LOGIC:
   * - Checks if data is less than 5 minutes old
   * - If yes and not forced, returns cached data
   * - If no or forced, fetches fresh data from server
   * 
   * ROLE-BASED FETCHING:
   * - Tourist: Gets all booking types (general, food, events, hotels)
   * - Providers: Gets their specific booking types only
   */
  const fetchBookings = useCallback(async (force = false) => {
    // Check if we need to fetch (cache not expired or force refresh)
    const now = Date.now();
    if (!force && lastFetch && (now - lastFetch) < CACHE_DURATION) {
      return;
    }

    // Cancel previous request if still ongoing
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Create new abort controller
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      setError(null);

      const fetchPromises = [];
      
      if (userRole === 'tourist') {
        // Fetch tourist bookings
        fetchPromises.push(
          api.booking.getTouristBookings().catch(err => ({ error: err, type: 'general' })),
          api.foodBooking.getTouristBookings().catch(err => ({ error: err, type: 'food' })),
          api.eventBooking.getTouristBookings().catch(err => ({ error: err, type: 'events' })),
          api.hotelBooking.getTouristBookings().catch(err => ({ error: err, type: 'hotels' }))
        );
      } else if (userRole === 'food_provider') {
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' })),
          api.foodBooking.getProviderBookings().catch(err => ({ error: err, type: 'food' }))
        );
      } else if (userRole === 'event_manager') {
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' })),
          api.eventBooking.getManagerBookings().catch(err => ({ error: err, type: 'events' }))
        );
      } else if (userRole === 'hotel_manager') {
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' })),
          api.hotelBooking.getManagerBookings().catch(err => ({ error: err, type: 'hotels' }))
        );
      } else {
        // Tour guide or other provider
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' }))
        );
      }

      const results = await Promise.allSettled(fetchPromises);
      
      // Only update state if component is still mounted
      if (!isMountedRef.current) return;

      const newBookings = { general: [], food: [], events: [], hotels: [] };
      const errors = [];

      if (userRole === 'tourist') {
        // Process tourist results
        const [generalRes, foodRes, eventRes, hotelRes] = results;
        
        if (generalRes.status === 'fulfilled' && !generalRes.value.error) {
          newBookings.general = generalRes.value.data?.bookings || [];
        } else if (generalRes.value?.error) {
          errors.push('Failed to load general bookings');
        }
        
        if (foodRes.status === 'fulfilled' && !foodRes.value.error) {
          newBookings.food = foodRes.value.data?.orders || [];
        } else if (foodRes.value?.error) {
          errors.push('Failed to load food orders');
        }
        
        if (eventRes.status === 'fulfilled' && !eventRes.value.error) {
          newBookings.events = eventRes.value.data?.bookings || [];
        } else if (eventRes.value?.error) {
          errors.push('Failed to load event bookings');
        }
        
        if (hotelRes.status === 'fulfilled' && !hotelRes.value.error) {
          newBookings.hotels = hotelRes.value.data?.bookings || [];
        } else if (hotelRes.value?.error) {
          errors.push('Failed to load hotel bookings');
        }
      } else {
        // Process provider results
        results.forEach((result, index) => {
          if (result.status === 'fulfilled' && !result.value.error) {
            const data = result.value.data;
            if (index === 0) {
              newBookings.general = data?.bookings || [];
            } else if (userRole === 'food_provider' && index === 1) {
              newBookings.food = data?.orders || [];
            } else if (userRole === 'event_manager' && index === 1) {
              newBookings.events = data?.bookings || [];
            } else if (userRole === 'hotel_manager' && index === 1) {
              newBookings.hotels = data?.bookings || [];
            }
          } else if (result.value?.error) {
            errors.push(`Failed to load ${result.value.type} bookings`);
          }
        });
      }

      setBookings(newBookings);
      setLastFetch(now);
      
      if (errors.length > 0) {
        setError(errors.join('; '));
      }

    } catch (err) {
      if (!isMountedRef.current) return;
      
      console.error('Error fetching bookings:', err);
      if (err.name !== 'AbortError') {
        setError('Failed to load bookings');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [userRole, lastFetch]);

  // Initial fetch
  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchBookings();
    }, CACHE_DURATION);

    return () => clearInterval(interval);
  }, [autoRefresh, fetchBookings]);

  const refreshBookings = useCallback(() => {
    return fetchBookings(true);
  }, [fetchBookings]);

  /**
   * Update Booking Status
   * Updates a booking's status in local state (optimistic update)
   * 
   * @param {string} bookingId - ID of the booking to update
   * @param {string} newStatus - New status (pending, approved, cancelled, etc.)
   * @param {string} bookingType - Type of booking (general, food, events, hotels)
   * 
   * Usage:
   * updateBookingStatus('123', 'approved', 'food');
   */
  const updateBookingStatus = useCallback((bookingId, newStatus, bookingType = 'general') => {
    setBookings(prev => {
      const updated = { ...prev };
      const bookingArray = updated[bookingType];
      const bookingIndex = bookingArray.findIndex(b => b._id === bookingId);
      
      if (bookingIndex !== -1) {
        updated[bookingType] = [...bookingArray];
        updated[bookingType][bookingIndex] = {
          ...updated[bookingType][bookingIndex],
          status: newStatus
        };
      }
      
      return updated;
    });
  }, []);

  /**
   * Remove Booking
   * Removes a booking from local state
   * 
   * @param {string} bookingId - ID of the booking to remove
   * @param {string} bookingType - Type of booking (general, food, events, hotels)
   * 
   * Usage:
   * removeBooking('123', 'events');
   */
  const removeBooking = useCallback((bookingId, bookingType = 'general') => {
    setBookings(prev => {
      const updated = { ...prev };
      updated[bookingType] = updated[bookingType].filter(b => b._id !== bookingId);
      return updated;
    });
  }, []);

  // =================================================================
  // COMPUTED VALUES - Automatically calculated from bookings data
  // =================================================================
  
  // Total number of bookings across all types
  const totalBookings = Object.values(bookings).reduce((sum, arr) => sum + arr.length, 0);
  
  // Count bookings by status (pending: 5, approved: 10, etc.)
  const bookingsByStatus = Object.values(bookings).flat().reduce((acc, booking) => {
    acc[booking.status] = (acc[booking.status] || 0) + 1;
    return acc;
  }, {});

  return {
    bookings,
    loading,
    error,
    totalBookings,
    bookingsByStatus,
    lastFetch,
    refreshBookings,
    updateBookingStatus,
    removeBooking,
    isCacheValid: lastFetch && (Date.now() - lastFetch) < CACHE_DURATION
  };
};

export default useBookings;