import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

/**
 * Custom hook for managing bookings with caching and performance optimizations
 */
export const useBookings = (userRole = 'tourist', autoRefresh = false) => {
  const [bookings, setBookings] = useState({
    general: [],
    food: [],
    events: [],
    hotels: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetch, setLastFetch] = useState(null);
  
  // Cache duration in milliseconds (5 minutes)
  const CACHE_DURATION = 5 * 60 * 1000;
  
  // Ref to track if component is mounted
  const isMountedRef = useRef(true);
  
  // Ref to store abort controller for cancelling requests
  const abortControllerRef = useRef(null);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // Cancel any ongoing requests when component unmounts
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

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
          api.foodBooking.getTouristFoodOrders().catch(err => ({ error: err, type: 'food' })),
          api.eventBooking.getTouristEventBookings().catch(err => ({ error: err, type: 'events' })),
          api.hotelBooking.getTouristHotelBookings().catch(err => ({ error: err, type: 'hotels' }))
        );
      } else if (userRole === 'food_provider') {
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' })),
          api.foodBooking.getProviderFoodOrders().catch(err => ({ error: err, type: 'food' }))
        );
      } else if (userRole === 'event_manager') {
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' })),
          api.eventBooking.getManagerEventBookings().catch(err => ({ error: err, type: 'events' }))
        );
      } else if (userRole === 'hotel_manager') {
        fetchPromises.push(
          api.booking.getProviderBookings().catch(err => ({ error: err, type: 'general' })),
          api.hotelBooking.getManagerHotelBookings().catch(err => ({ error: err, type: 'hotels' }))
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

  const removeBooking = useCallback((bookingId, bookingType = 'general') => {
    setBookings(prev => {
      const updated = { ...prev };
      updated[bookingType] = updated[bookingType].filter(b => b._id !== bookingId);
      return updated;
    });
  }, []);

  // Memoized computed values
  const totalBookings = Object.values(bookings).reduce((sum, arr) => sum + arr.length, 0);
  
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