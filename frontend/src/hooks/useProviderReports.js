/**
 * ========================================
 * USE PROVIDER REPORTS HOOK
 * ========================================
 * 
 * Hook for managing provider reports and analytics.
 * Helps providers track their business performance with:
 * - Booking reports (how many bookings, statuses, trends)
 * - Income reports (revenue, earnings, payment tracking)
 * - CSV export functionality
 * 
 * PERFECT FOR:
 * - Tour guides tracking bookings
 * - Restaurants monitoring orders
 * - Hotels analyzing reservations
 * - Event managers reviewing ticket sales
 * 
 * HOW TO USE:
 * const { 
 *   bookingReports, 
 *   fetchBookingReports, 
 *   getBookingReportDownloadUrl 
 * } = useProviderReports();
 * 
 * // Fetch reports with date range
 * await fetchBookingReports({ startDate: '2024-01-01', endDate: '2024-01-31' });
 * 
 * // Download as CSV
 * const downloadUrl = getBookingReportDownloadUrl({ startDate: '2024-01-01' });
 * window.open(downloadUrl, '_blank');
 */

import { useState } from 'react';
import api from '../services/api';

/**
 * Custom hook for provider reports
 * @returns {Object} Functions and state for managing provider reports
 */
const useProviderReports = () => {
    // =================================================================
    // STATE MANAGEMENT
    // =================================================================
    
    /**
     * Booking Reports State
     * Contains: bookings count, revenue, status breakdown, trends
     */
    const [bookingReports, setBookingReports] = useState({
        loading: false,  // Is report being fetched?
        data: null,      // Report data (bookings, stats, charts)
        error: null,     // Any error messages
    });

    /**
     * Income Reports State
     * Contains: total earnings, payment breakdown, pending amounts
     */
    const [incomeReports, setIncomeReports] = useState({
        loading: false,  // Is report being fetched?
        data: null,      // Income data (revenue, payments, analytics)
        error: null,     // Any error messages
    });

    // =================================================================
    // FUNCTIONS
    // =================================================================

    /**
     * Fetch Booking Reports
     * Gets detailed booking statistics for the provider
     * 
     * @param {Object} params - Query parameters
     * @param {string} params.startDate - Start date (YYYY-MM-DD)
     * @param {string} params.endDate - End date (YYYY-MM-DD)
     * @param {string} params.status - Filter by status (optional)
     * @param {string} params.groupBy - Group by (day, week, month)
     * @returns {Promise<Object>} Report data
     * 
     * Usage:
     * await fetchBookingReports({ 
     *   startDate: '2024-01-01', 
     *   endDate: '2024-01-31',
     *   groupBy: 'week' 
     * });
     */
    const fetchBookingReports = async (params = {}) => {
        // Set loading state
        setBookingReports({
            loading: true,
            data: null,
            error: null,
        });

        try {
            // Call API to get booking reports
            const response = await api.providerReports.getBookingReport(params);
            
            // Update state with successful data
            setBookingReports({
                loading: false,
                data: response.data,  // Contains bookings, stats, charts
                error: null,
            });
            
            return response;
        } catch (error) {
            // Handle errors
            setBookingReports({
                loading: false,
                data: null,
                error: error.message || 'Failed to fetch booking reports',
            });
            throw error;
        }
    };

    /**
     * Fetch Income Reports
     * Gets revenue and payment statistics for the provider
     * 
     * @param {Object} params - Query parameters
     * @param {string} params.startDate - Start date (YYYY-MM-DD)
     * @param {string} params.endDate - End date (YYYY-MM-DD)
     * @param {string} params.paymentStatus - Filter by payment status (optional)
     * @param {string} params.groupBy - Group by (day, week, month)
     * @returns {Promise<Object>} Income report data
     * 
     * Usage:
     * await fetchIncomeReports({ 
     *   startDate: '2024-01-01', 
     *   endDate: '2024-01-31' 
     * });
     */
    const fetchIncomeReports = async (params = {}) => {
        // Set loading state
        setIncomeReports({
            loading: true,
            data: null,
            error: null,
        });

        try {
            // Call API to get income reports
            const response = await api.providerReports.getIncomeReport(params);
            
            // Update state with successful data
            setIncomeReports({
                loading: false,
                data: response.data,  // Contains revenue, payments, analytics
                error: null,
            });
            
            return response;
        } catch (error) {
            // Handle errors
            setIncomeReports({
                loading: false,
                data: null,
                error: error.message || 'Failed to fetch income reports',
            });
            throw error;
        }
    };

    /**
     * Get Booking Report Download URL
     * Returns URL for downloading booking report as CSV file
     * 
     * @param {Object} params - Query parameters (same as fetchBookingReports)
     * @returns {string} Download URL
     * 
     * Usage:
     * const url = getBookingReportDownloadUrl({ startDate: '2024-01-01' });
     * window.open(url, '_blank'); // Opens download in new tab
     * 
     * // OR create a download link
     * <a href={url} download>Download Booking Report</a>
     */
    const getBookingReportDownloadUrl = (params = {}) => {
        return api.providerReports.downloadBookingReportCSV(params);
    };

    /**
     * Get Income Report Download URL
     * Returns URL for downloading income report as CSV file
     * 
     * @param {Object} params - Query parameters (same as fetchIncomeReports)
     * @returns {string} Download URL
     * 
     * Usage:
     * const url = getIncomeReportDownloadUrl({ startDate: '2024-01-01' });
     * window.open(url, '_blank');
     */
    const getIncomeReportDownloadUrl = (params = {}) => {
        return api.providerReports.downloadIncomeReportCSV(params);
    };

    // =================================================================
    // RETURN
    // =================================================================

    return {
        // Booking Reports
        bookingReports,              // { loading, data, error }
        fetchBookingReports,         // Function to fetch booking reports
        getBookingReportDownloadUrl, // Function to get CSV download URL
        
        // Income Reports
        incomeReports,               // { loading, data, error }
        fetchIncomeReports,          // Function to fetch income reports
        getIncomeReportDownloadUrl,  // Function to get CSV download URL
    };
};

/**
 * =================================================================
 * USAGE EXAMPLES
 * =================================================================
 * 
 * BASIC USAGE:
 * 
 * import useProviderReports from '../hooks/useProviderReports';
 * 
 * function ReportsPage() {
 *   const { 
 *     bookingReports, 
 *     fetchBookingReports,
 *     getBookingReportDownloadUrl 
 *   } = useProviderReports();
 *   
 *   // Fetch reports on component load
 *   useEffect(() => {
 *     fetchBookingReports({ 
 *       startDate: '2024-01-01', 
 *       endDate: '2024-01-31' 
 *     });
 *   }, []);
 *   
 *   // Download CSV
 *   const handleDownload = () => {
 *     const url = getBookingReportDownloadUrl({ 
 *       startDate: '2024-01-01' 
 *     });
 *     window.open(url, '_blank');
 *   };
 *   
 *   return (
 *     <div>
 *       {bookingReports.loading && <div>Loading reports...</div>}
 *       
 *       {bookingReports.error && (
 *         <div className="error">{bookingReports.error}</div>
 *       )}
 *       
 *       {bookingReports.data && (
 *         <div>
 *           <h2>Total Bookings: {bookingReports.data.total}</h2>
 *           <h3>Revenue: ${bookingReports.data.revenue}</h3>
 *           
 *           <button onClick={handleDownload}>
 *             Download CSV Report
 *           </button>
 *         </div>
 *       )}
 *     </div>
 *   );
 * }
 * 
 * =================================================================
 * 
 * ADVANCED USAGE - WITH DATE FILTERS:
 * 
 * function AdvancedReports() {
 *   const { fetchBookingReports, bookingReports } = useProviderReports();
 *   const [dateRange, setDateRange] = useState({
 *     startDate: '2024-01-01',
 *     endDate: '2024-01-31'
 *   });
 *   
 *   const handleDateChange = async (newDateRange) => {
 *     setDateRange(newDateRange);
 *     await fetchBookingReports(newDateRange);
 *   };
 *   
 *   return (
 *     <div>
 *       <DateRangePicker onChange={handleDateChange} />
 *       {bookingReports.data && (
 *         <ReportChart data={bookingReports.data} />
 *       )}
 *     </div>
 *   );
 * }
 * 
 * =================================================================
 * 
 * INCOME REPORTS USAGE:
 * 
 * function IncomeReportsPage() {
 *   const { 
 *     incomeReports, 
 *     fetchIncomeReports,
 *     getIncomeReportDownloadUrl 
 *   } = useProviderReports();
 *   
 *   useEffect(() => {
 *     fetchIncomeReports({ 
 *       startDate: '2024-01-01', 
 *       endDate: '2024-12-31',
 *       paymentStatus: 'paid' 
 *     });
 *   }, []);
 *   
 *   return (
 *     <div>
 *       {incomeReports.data && (
 *         <div>
 *           <h2>Total Revenue: ${incomeReports.data.totalRevenue}</h2>
 *           <h3>Pending Payments: ${incomeReports.data.pending}</h3>
 *           <h3>Completed: ${incomeReports.data.completed}</h3>
 *         </div>
 *       )}
 *     </div>
 *   );
 * }
 */

export default useProviderReports;
