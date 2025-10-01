import { useState } from 'react';
import api from '../services/api';

/**
 * Custom hook for provider reports
 * @returns {Object} Functions and state for managing provider reports
 */
const useProviderReports = () => {
    const [bookingReports, setBookingReports] = useState({
        loading: false,
        data: null,
        error: null,
    });

    const [incomeReports, setIncomeReports] = useState({
        loading: false,
        data: null,
        error: null,
    });

    /**
     * Fetch booking reports
     * @param {Object} params - Query parameters
     */
    const fetchBookingReports = async (params = {}) => {
        setBookingReports({
            loading: true,
            data: null,
            error: null,
        });

        try {
            const response = await api.providerReports.getBookingReport(params);
            setBookingReports({
                loading: false,
                data: response.data,
                error: null,
            });
            return response;
        } catch (error) {
            setBookingReports({
                loading: false,
                data: null,
                error: error.message || 'Failed to fetch booking reports',
            });
            throw error;
        }
    };

    /**
     * Fetch income reports
     * @param {Object} params - Query parameters
     */
    const fetchIncomeReports = async (params = {}) => {
        setIncomeReports({
            loading: true,
            data: null,
            error: null,
        });

        try {
            const response = await api.providerReports.getIncomeReport(params);
            setIncomeReports({
                loading: false,
                data: response.data,
                error: null,
            });
            return response;
        } catch (error) {
            setIncomeReports({
                loading: false,
                data: null,
                error: error.message || 'Failed to fetch income reports',
            });
            throw error;
        }
    };

    /**
     * Get URL for downloading booking report as CSV
     * @param {Object} params - Query parameters
     * @returns {string} Download URL
     */
    const getBookingReportDownloadUrl = (params = {}) => {
        return api.providerReports.downloadBookingReportCSV(params);
    };

    /**
     * Get URL for downloading income report as CSV
     * @param {Object} params - Query parameters
     * @returns {string} Download URL
     */
    const getIncomeReportDownloadUrl = (params = {}) => {
        return api.providerReports.downloadIncomeReportCSV(params);
    };

    return {
        bookingReports,
        incomeReports,
        fetchBookingReports,
        fetchIncomeReports,
        getBookingReportDownloadUrl,
        getIncomeReportDownloadUrl,
    };
};

export default useProviderReports;