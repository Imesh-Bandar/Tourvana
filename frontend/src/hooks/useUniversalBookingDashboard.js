/**
 * Universal Booking Dashboard Hook
 * 
 * Custom hook that provides booking management functionality for all user roles.
 * Handles data fetching, filtering, and actions in a unified way.
 */

import { useState, useEffect, useCallback, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { getUserBookings, handleBookingAction, filterBookings } from '../utils/bookingHelpers.js';
import { toast } from 'react-hot-toast';

/**
 * Universal booking dashboard hook
 * @param {Object} options - Configuration options
 * @returns {Object} Booking state and actions
 */
export const useUniversalBookingDashboard = (options = {}) => {
    const { user } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [stats, setStats] = useState({});
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);

    // Filter state
    const [filters, setFilters] = useState({
        status: 'all',
        provider_type: 'all',
        search: '',
        page: 1,
        limit: options.pageSize || 10,
        ...options.defaultFilters
    });

    /**
     * Fetch bookings data
     */
    const fetchBookings = useCallback(async () => {
        if (!user) return;

        try {
            setLoading(true);
            setError(null);

            const result = await getUserBookings(user.primary_role, filters);

            if (result.success) {
                setBookings(result.bookings);
                setStats(result.stats);
                setPagination(result.pagination);

                // Apply client-side filtering if needed
                const filtered = filterBookings(result.bookings, filters);
                setFilteredBookings(filtered);
            } else {
                setError(result.error);
                toast.error(result.error || 'Failed to fetch bookings');
            }
        } catch (err) {
            setError(err.message);
            toast.error('Failed to fetch bookings');
        } finally {
            setLoading(false);
        }
    }, [user, filters]);

    /**
     * Handle booking actions (approve, reject, cancel, etc.)
     */
    const performBookingAction = useCallback(async (actionType, booking, additionalData = {}) => {
        try {
            setActionLoading(true);

            const result = await handleBookingAction(actionType, booking, additionalData);

            if (result.success) {
                // Update local state
                setBookings(prevBookings =>
                    prevBookings.map(b =>
                        b._id === booking._id ? { ...b, ...result.data } : b
                    )
                );

                // Update filtered bookings
                setFilteredBookings(prevFiltered =>
                    prevFiltered.map(b =>
                        b._id === booking._id ? { ...b, ...result.data } : b
                    )
                );

                toast.success(result.message);

                // Refresh stats
                fetchBookings();

                return { success: true, data: result.data };
            } else {
                toast.error(result.error);
                return { success: false, error: result.error };
            }
        } catch (err) {
            const errorMessage = err.message || 'Failed to perform action';
            toast.error(errorMessage);
            return { success: false, error: errorMessage };
        } finally {
            setActionLoading(false);
        }
    }, [fetchBookings]);

    /**
     * Update filters and refetch data
     */
    const updateFilters = useCallback((newFilters) => {
        setFilters(prev => ({
            ...prev,
            ...newFilters,
            page: newFilters.page || 1 // Reset to page 1 when filters change (except pagination)
        }));
    }, []);

    /**
     * Reset filters to default
     */
    const resetFilters = useCallback(() => {
        setFilters({
            status: 'all',
            provider_type: 'all',
            search: '',
            page: 1,
            limit: options.pageSize || 10,
            ...options.defaultFilters
        });
    }, [options.pageSize, options.defaultFilters]);

    /**
     * Handle pagination
     */
    const handlePageChange = useCallback((newPage) => {
        setFilters(prev => ({ ...prev, page: newPage }));
    }, []);

    /**
     * Get booking counts by status
     */
    const getBookingCounts = useCallback(() => {
        const counts = {
            total: bookings.length,
            pending: 0,
            approved: 0,
            rejected: 0,
            cancelled: 0,
            completed: 0
        };

        bookings.forEach(booking => {
            if (counts[booking.status] !== undefined) {
                counts[booking.status]++;
            }
        });

        return counts;
    }, [bookings]);

    /**
     * Get role-specific statistics
     */
    const getRoleStats = useCallback(() => {
        const baseStats = {
            ...stats,
            bookingCounts: getBookingCounts()
        };

        if (user?.primary_role === 'tourist') {
            return {
                ...baseStats,
                totalSpent: stats.totalRevenue || 0,
                activeTrips: stats.approved || 0,
                upcomingBookings: bookings.filter(b =>
                    ['pending', 'approved'].includes(b.status) &&
                    new Date(b.booking_date) > new Date()
                ).length
            };
        } else {
            return {
                ...baseStats,
                totalEarnings: stats.totalRevenue || 0,
                pendingApprovals: stats.pending || 0,
                activeServices: stats.approved || 0,
                completedServices: stats.completed || 0
            };
        }
    }, [stats, bookings, user, getBookingCounts]);

    /**
     * Apply local filters to bookings
     */
    useEffect(() => {
        const filtered = filterBookings(bookings, filters);
        setFilteredBookings(filtered);
    }, [bookings, filters]);

    /**
     * Fetch data when filters change (debounced)
     */
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchBookings();
        }, 300); // Debounce API calls

        return () => clearTimeout(timeoutId);
    }, [filters.page, filters.status, filters.provider_type]); // Only for server-side filters

    /**
     * Initial data fetch
     */
    useEffect(() => {
        if (user) {
            fetchBookings();
        }
    }, [user]);

    /**
     * Quick action helpers
     */
    const quickActions = {
        approveBooking: (booking, message, finalPrice) =>
            performBookingAction('approve', booking, { message, final_price: finalPrice }),

        rejectBooking: (booking, message) =>
            performBookingAction('reject', booking, { message }),

        cancelBooking: (booking, reason) =>
            performBookingAction('cancel', booking, { reason }),

        completeBooking: (booking, message) =>
            performBookingAction('complete', booking, { message })
    };

    return {
        // Data
        bookings: filteredBookings,
        allBookings: bookings,
        stats: getRoleStats(),
        pagination,

        // State
        loading,
        actionLoading,
        error,
        filters,

        // Actions
        fetchBookings,
        performBookingAction,
        updateFilters,
        resetFilters,
        handlePageChange,
        quickActions,

        // Computed values
        bookingCounts: getBookingCounts(),
        userRole: user?.primary_role,

        // Helpers
        isEmpty: !loading && filteredBookings.length === 0,
        hasError: !!error,
        canLoadMore: pagination?.currentPage < pagination?.totalPages
    };
};

export default useUniversalBookingDashboard;