/**
 * Provider Reports Controller
 * Generates booking and income reports for service providers
 */

import moment from 'moment';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import EventBooking from '../../models/Booking/EventBooking.model.js';
import HotelRoomBooking from '../../models/Booking/HotelRoomBooking.model.js';
import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';

/**
 * Generate booking report for the provider
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const generateBookingReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const providerRole = req.user.primary_role;

        const {
            format = 'json',
            startDate,
            endDate,
            status,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter
        const filter = { provider_id: userId };

        // Add date filter if provided
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        // Add status filter if provided
        if (status && status !== 'all') {
            filter.status = status;
        }

        // Sort options
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

        // Get bookings based on provider type
        let bookings = [];
        let totalRevenue = 0;
        let bookingModel;

        switch (providerRole) {
            case 'food_provider':
                bookingModel = FoodBooking;
                break;
            case 'event_manager':
                bookingModel = EventBooking;
                break;
            case 'hotel_manager':
                bookingModel = HotelRoomBooking;
                break;
            case 'tour_guide':
                bookingModel = TourGuideBooking;
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid provider type'
                });
        }

        // Get bookings
        bookings = await bookingModel
            .find(filter)
            .sort(sort)
            .lean();

        // Calculate total revenue
        totalRevenue = bookings.reduce((total, booking) => {
            return total + (booking.total_price || 0);
        }, 0);

        // Format the bookings data
        const formattedBookings = bookings.map(booking => {
            const formattedBooking = {
                id: booking._id,
                created_at: booking.createdAt,
                status: booking.status,
                customer_name: booking.customer_name || 'N/A',
                total_price: booking.total_price || 0,
                payment_status: booking.payment_status || 'unpaid',
            };

            // Add type-specific fields
            switch (providerRole) {
                case 'food_provider':
                    formattedBooking.items = booking.items?.length || 0;
                    formattedBooking.delivery_address = booking.delivery_address || 'N/A';
                    break;
                case 'event_manager':
                    formattedBooking.event_name = booking.event_name || 'N/A';
                    formattedBooking.tickets = booking.number_of_tickets || 0;
                    break;
                case 'hotel_manager':
                    formattedBooking.room_type = booking.room_type || 'N/A';
                    formattedBooking.nights = booking.nights || 0;
                    break;
                case 'tour_guide':
                    formattedBooking.trip_name = booking.trip_name || 'N/A';
                    formattedBooking.start_date = booking.start_date;
                    formattedBooking.end_date = booking.end_date;
                    break;
            }

            return formattedBooking;
        });

        // Generate statistics
        const stats = {
            total_bookings: bookings.length,
            total_revenue: totalRevenue,
            status_counts: {
                pending: bookings.filter(b => b.status === 'pending').length,
                confirmed: bookings.filter(b => b.status === 'confirmed').length,
                completed: bookings.filter(b => b.status === 'completed').length,
                cancelled: bookings.filter(b => b.status === 'cancelled').length,
            }
        };

        // Add monthly breakdown
        const monthly = {};
        bookings.forEach(booking => {
            const monthYear = moment(booking.createdAt).format('YYYY-MM');
            if (!monthly[monthYear]) {
                monthly[monthYear] = {
                    count: 0,
                    revenue: 0
                };
            }
            monthly[monthYear].count += 1;
            monthly[monthYear].revenue += (booking.total_price || 0);
        });

        // Convert monthly object to array for easier consumption
        stats.monthly_breakdown = Object.keys(monthly).map(month => ({
            month,
            count: monthly[month].count,
            revenue: monthly[month].revenue
        })).sort((a, b) => a.month.localeCompare(b.month));

        // Handle CSV format
        if (format === 'csv') {
            // Send CSV header
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="booking_report_${providerRole}_${moment().format('YYYY-MM-DD')}.csv"`);

            // Create CSV header row based on provider type
            let headerRow = 'ID,Created At,Status,Customer Name,Total Price,Payment Status';

            switch (providerRole) {
                case 'food_provider':
                    headerRow += ',Number of Items,Delivery Address';
                    break;
                case 'event_manager':
                    headerRow += ',Event Name,Number of Tickets';
                    break;
                case 'hotel_manager':
                    headerRow += ',Room Type,Number of Nights';
                    break;
                case 'tour_guide':
                    headerRow += ',Trip Name,Start Date,End Date';
                    break;
            }

            // Add header row to output
            let csvOutput = headerRow + '\n';

            // Add data rows
            formattedBookings.forEach(booking => {
                let row = `"${booking.id}",${moment(booking.created_at).format('YYYY-MM-DD HH:mm:ss')},"${booking.status}","${booking.customer_name}",${booking.total_price},"${booking.payment_status}"`;

                switch (providerRole) {
                    case 'food_provider':
                        row += `,${booking.items},"${booking.delivery_address}"`;
                        break;
                    case 'event_manager':
                        row += `,"${booking.event_name}",${booking.tickets}`;
                        break;
                    case 'hotel_manager':
                        row += `,"${booking.room_type}",${booking.nights}`;
                        break;
                    case 'tour_guide':
                        row += `,"${booking.trip_name}",${booking.start_date ? moment(booking.start_date).format('YYYY-MM-DD') : 'N/A'},${booking.end_date ? moment(booking.end_date).format('YYYY-MM-DD') : 'N/A'}`;
                        break;
                }

                csvOutput += row + '\n';
            });

            return res.send(csvOutput);
        }

        // JSON response
        return res.status(200).json({
            success: true,
            data: {
                bookings: formattedBookings,
                stats,
                provider_type: providerRole,
                filter_criteria: {
                    startDate: startDate || 'all time',
                    endDate: endDate || 'present',
                    status: status || 'all'
                }
            }
        });

    } catch (error) {
        console.error('Error generating booking report:', error);
        return res.status(500).json({
            success: false,
            message: 'Error generating booking report',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Generate income report for the provider
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const generateIncomeReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const providerRole = req.user.primary_role;

        const {
            format = 'json',
            startDate,
            endDate,
            groupBy = 'month' // 'day', 'month', 'year'
        } = req.query;

        // Build filter
        const filter = { provider_id: userId };

        // Add date filter if provided
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        // Filter by completed status for revenue calculation
        filter.status = 'completed';

        // Get bookings based on provider type
        let bookings = [];
        let bookingModel;

        switch (providerRole) {
            case 'food_provider':
                bookingModel = FoodBooking;
                break;
            case 'event_manager':
                bookingModel = EventBooking;
                break;
            case 'hotel_manager':
                bookingModel = HotelRoomBooking;
                break;
            case 'tour_guide':
                bookingModel = TourGuideBooking;
                break;
            default:
                return res.status(400).json({
                    success: false,
                    message: 'Invalid provider type'
                });
        }

        // Get completed bookings
        bookings = await bookingModel
            .find(filter)
            .sort({ createdAt: 1 })
            .lean();

        // Calculate total revenue
        const totalRevenue = bookings.reduce((total, booking) => {
            return total + (booking.total_price || 0);
        }, 0);

        // Group revenue by time period
        const revenueByPeriod = {};

        bookings.forEach(booking => {
            let periodKey;

            switch (groupBy) {
                case 'day':
                    periodKey = moment(booking.createdAt).format('YYYY-MM-DD');
                    break;
                case 'month':
                    periodKey = moment(booking.createdAt).format('YYYY-MM');
                    break;
                case 'year':
                    periodKey = moment(booking.createdAt).format('YYYY');
                    break;
                default:
                    periodKey = moment(booking.createdAt).format('YYYY-MM');
            }

            if (!revenueByPeriod[periodKey]) {
                revenueByPeriod[periodKey] = {
                    period: periodKey,
                    revenue: 0,
                    bookings: 0
                };
            }

            revenueByPeriod[periodKey].revenue += (booking.total_price || 0);
            revenueByPeriod[periodKey].bookings += 1;
        });

        // Convert to array and sort by period
        const revenueTimeSeries = Object.values(revenueByPeriod).sort((a, b) => {
            return a.period.localeCompare(b.period);
        });

        // Calculate average booking value
        const avgBookingValue = bookings.length > 0 ? totalRevenue / bookings.length : 0;

        // Generate result
        const report = {
            provider_id: userId,
            provider_type: providerRole,
            total_revenue: totalRevenue,
            total_bookings: bookings.length,
            average_booking_value: avgBookingValue,
            time_period: {
                start: startDate || bookings[0]?.createdAt || null,
                end: endDate || bookings[bookings.length - 1]?.createdAt || null
            },
            revenue_by_period: revenueTimeSeries
        };

        // Handle CSV format
        if (format === 'csv') {
            // Send CSV header
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename="income_report_${providerRole}_${moment().format('YYYY-MM-DD')}.csv"`);

            // Create CSV
            let csvOutput = 'Period,Revenue,Number of Bookings\n';

            revenueTimeSeries.forEach(period => {
                csvOutput += `${period.period},${period.revenue},${period.bookings}\n`;
            });

            // Add summary
            csvOutput += '\n';
            csvOutput += `Total Revenue,${totalRevenue}\n`;
            csvOutput += `Total Bookings,${bookings.length}\n`;
            csvOutput += `Average Booking Value,${avgBookingValue.toFixed(2)}\n`;

            return res.send(csvOutput);
        }

        // JSON response
        return res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        console.error('Error generating income report:', error);
        return res.status(500).json({
            success: false,
            message: 'Error generating income report',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};