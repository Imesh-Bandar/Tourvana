import User from '../../models/Auth/User.Model.js';
import GeneralBooking from '../../models/Booking/Booking.model.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import EventBooking from '../../models/Booking/EventBooking.model.js';
import HotelRoomBooking from '../../models/Booking/HotelRoomBooking.model.js';

/**
 * Enhanced report generation controller
 */

/**
 * Generate comprehensive user report
 */
export const generateUserReport = async (req, res) => {
    try {
        const { format = 'json', startDate, endDate, role, includeBookings = false } = req.query;

        // Build filter for date range
        const filter = {};
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        if (role && role !== 'all') {
            filter.primary_role = role;
        }

        // Get basic user statistics
        const [userStats, roleBreakdown, verificationStats, monthlyStats] = await Promise.all([
            // Total user count
            User.countDocuments(filter),
            
            // Role breakdown
            User.aggregate([
                { $match: filter },
                { $group: { _id: '$primary_role', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ]),
            
            // Verification status breakdown
            User.aggregate([
                { $match: filter },
                { $group: { _id: '$verification_status', count: { $sum: 1 } } }
            ]),
            
            // Monthly registration stats
            User.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' }
                        },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': -1, '_id.month': -1 } }
            ])
        ]);

        let bookingStats = null;
        if (includeBookings === 'true') {
            bookingStats = await generateBookingStats(filter);
        }

        const report = {
            generatedAt: new Date(),
            filters: { startDate, endDate, role, includeBookings },
            summary: {
                totalUsers: userStats,
                roleBreakdown: roleBreakdown.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                verificationBreakdown: verificationStats.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                monthlyRegistrations: monthlyStats
            },
            bookingStats
        };

        if (format === 'csv') {
            return generateCSVReport(res, report);
        }

        res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        console.error('Generate user report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating user report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
        });
    }
};

/**
 * Generate booking statistics
 */
const generateBookingStats = async (userFilter) => {
    try {
        const [generalBookings, foodBookings, eventBookings, hotelBookings] = await Promise.all([
            GeneralBooking.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'tourist_id',
                        foreignField: '_id',
                        as: 'tourist'
                    }
                },
                { $unwind: '$tourist' },
                { $match: userFilter.createdAt ? { 'tourist.createdAt': userFilter.createdAt } : {} },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        totalRevenue: { $sum: '$total_cost' }
                    }
                }
            ]),
            
            FoodBooking.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'tourist_id',
                        foreignField: '_id',
                        as: 'tourist'
                    }
                },
                { $unwind: '$tourist' },
                { $match: userFilter.createdAt ? { 'tourist.createdAt': userFilter.createdAt } : {} },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        totalRevenue: { $sum: '$total_amount' }
                    }
                }
            ]),
            
            EventBooking.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'tourist_id',
                        foreignField: '_id',
                        as: 'tourist'
                    }
                },
                { $unwind: '$tourist' },
                { $match: userFilter.createdAt ? { 'tourist.createdAt': userFilter.createdAt } : {} },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        totalRevenue: { $sum: '$total_amount' }
                    }
                }
            ]),
            
            HotelRoomBooking.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'tourist_id',
                        foreignField: '_id',
                        as: 'tourist'
                    }
                },
                { $unwind: '$tourist' },
                { $match: userFilter.createdAt ? { 'tourist.createdAt': userFilter.createdAt } : {} },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                        totalRevenue: { $sum: '$total_amount' }
                    }
                }
            ])
        ]);

        return {
            general: generalBookings,
            food: foodBookings,
            events: eventBookings,
            hotels: hotelBookings,
            totalBookings: [
                ...generalBookings,
                ...foodBookings,
                ...eventBookings,
                ...hotelBookings
            ].reduce((sum, item) => sum + item.count, 0),
            totalRevenue: [
                ...generalBookings,
                ...foodBookings,
                ...eventBookings,
                ...hotelBookings
            ].reduce((sum, item) => sum + (item.totalRevenue || 0), 0)
        };
    } catch (error) {
        console.error('Error generating booking stats:', error);
        return null;
    }
};

/**
 * Generate CSV format report
 */
const generateCSVReport = (res, report) => {
    try {
        let csv = 'Report Type,Category,Value\n';
        
        // Add summary data
        csv += `Total Users,Count,${report.summary.totalUsers}\n`;
        
        // Add role breakdown
        Object.entries(report.summary.roleBreakdown).forEach(([role, count]) => {
            csv += `Role Breakdown,${role},${count}\n`;
        });
        
        // Add verification breakdown
        Object.entries(report.summary.verificationBreakdown).forEach(([status, count]) => {
            csv += `Verification Status,${status},${count}\n`;
        });
        
        // Add monthly registrations
        report.summary.monthlyRegistrations.forEach(item => {
            csv += `Monthly Registrations,${item._id.year}-${item._id.month.toString().padStart(2, '0')},${item.count}\n`;
        });
        
        // Add booking stats if available
        if (report.bookingStats) {
            csv += `Total Bookings,Count,${report.bookingStats.totalBookings}\n`;
            csv += `Total Revenue,Amount,${report.bookingStats.totalRevenue}\n`;
        }

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=comprehensive-report.csv');
        return res.send(csv);
    } catch (error) {
        console.error('Error generating CSV:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating CSV report'
        });
    }
};

/**
 * Generate booking report
 */
export const generateBookingReport = async (req, res) => {
    try {
        const { format = 'json', startDate, endDate, status, providerType } = req.query;

        const filter = {};
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        if (status && status !== 'all') {
            filter.status = status;
        }

        if (providerType && providerType !== 'all') {
            filter.provider_type = providerType;
        }

        // Get booking statistics from all booking types
        const [generalBookings, foodBookings, eventBookings, hotelBookings] = await Promise.all([
            GeneralBooking.find(filter).populate('tourist_id', 'name email').populate('provider_id', 'name email'),
            FoodBooking.find(filter).populate('tourist_id', 'name email').populate('food_provider_id', 'name email'),
            EventBooking.find(filter).populate('tourist_id', 'name email').populate('event_manager_id', 'name email'),
            HotelRoomBooking.find(filter).populate('tourist_id', 'name email').populate('hotel_manager_id', 'name email')
        ]);

        const report = {
            generatedAt: new Date(),
            filters: { startDate, endDate, status, providerType },
            summary: {
                totalBookings: generalBookings.length + foodBookings.length + eventBookings.length + hotelBookings.length,
                generalBookings: generalBookings.length,
                foodBookings: foodBookings.length,
                eventBookings: eventBookings.length,
                hotelBookings: hotelBookings.length
            },
            data: {
                general: generalBookings,
                food: foodBookings,
                events: eventBookings,
                hotels: hotelBookings
            }
        };

        if (format === 'csv') {
            return generateBookingCSV(res, report);
        }

        res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        console.error('Generate booking report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating booking report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
        });
    }
};

/**
 * Generate booking CSV report
 */
const generateBookingCSV = (res, report) => {
    try {
        let csv = 'Booking Type,Booking ID,Tourist Name,Tourist Email,Provider Name,Status,Amount,Created Date\n';
        
        // Add general bookings
        report.data.general.forEach(booking => {
            csv += `General,${booking.booking_id},${booking.tourist_id?.name || 'N/A'},${booking.tourist_id?.email || 'N/A'},${booking.provider_id?.name || 'N/A'},${booking.status},${booking.total_cost || 0},${booking.createdAt}\n`;
        });
        
        // Add food bookings
        report.data.food.forEach(booking => {
            csv += `Food,${booking.booking_id},${booking.tourist_id?.name || 'N/A'},${booking.tourist_id?.email || 'N/A'},${booking.food_provider_id?.name || 'N/A'},${booking.status},${booking.total_amount || 0},${booking.createdAt}\n`;
        });
        
        // Add event bookings
        report.data.events.forEach(booking => {
            csv += `Event,${booking.booking_id},${booking.tourist_id?.name || 'N/A'},${booking.tourist_id?.email || 'N/A'},${booking.event_manager_id?.name || 'N/A'},${booking.status},${booking.total_amount || 0},${booking.createdAt}\n`;
        });
        
        // Add hotel bookings
        report.data.hotels.forEach(booking => {
            csv += `Hotel,${booking.booking_id},${booking.tourist_id?.name || 'N/A'},${booking.tourist_id?.email || 'N/A'},${booking.hotel_manager_id?.name || 'N/A'},${booking.status},${booking.total_amount || 0},${booking.createdAt}\n`;
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=booking-report.csv');
        return res.send(csv);
    } catch (error) {
        console.error('Error generating booking CSV:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating booking CSV report'
        });
    }
};

/**
 * Generate provider performance report
 */
export const generateProviderReport = async (req, res) => {
    try {
        const { format = 'json', startDate, endDate, providerType } = req.query;

        const filter = { primary_role: { $in: ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'] } };
        
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) filter.createdAt.$gte = new Date(startDate);
            if (endDate) filter.createdAt.$lte = new Date(endDate);
        }

        if (providerType && providerType !== 'all') {
            filter.primary_role = providerType;
        }

        // Get providers with their booking statistics
        const providers = await User.find(filter).select('name email primary_role verification_status createdAt');
        
        const providerStats = await Promise.all(providers.map(async (provider) => {
            const [generalBookings, foodBookings, eventBookings, hotelBookings] = await Promise.all([
                GeneralBooking.countDocuments({ provider_id: provider._id }),
                provider.primary_role === 'food_provider' ? FoodBooking.countDocuments({ food_provider_id: provider._id }) : 0,
                provider.primary_role === 'event_manager' ? EventBooking.countDocuments({ event_manager_id: provider._id }) : 0,
                provider.primary_role === 'hotel_manager' ? HotelRoomBooking.countDocuments({ hotel_manager_id: provider._id }) : 0
            ]);

            const totalBookings = generalBookings + foodBookings + eventBookings + hotelBookings;

            return {
                ...provider.toObject(),
                bookingStats: {
                    totalBookings,
                    generalBookings,
                    foodBookings,
                    eventBookings,
                    hotelBookings
                }
            };
        }));

        const report = {
            generatedAt: new Date(),
            filters: { startDate, endDate, providerType },
            summary: {
                totalProviders: providers.length,
                averageBookingsPerProvider: providerStats.reduce((sum, p) => sum + p.bookingStats.totalBookings, 0) / providers.length || 0
            },
            data: providerStats
        };

        if (format === 'csv') {
            return generateProviderCSV(res, report);
        }

        res.status(200).json({
            success: true,
            data: report
        });

    } catch (error) {
        console.error('Generate provider report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating provider report',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Report generation failed'
        });
    }
};

/**
 * Generate provider CSV report
 */
const generateProviderCSV = (res, report) => {
    try {
        let csv = 'Provider Name,Email,Type,Verification Status,Total Bookings,General Bookings,Food Bookings,Event Bookings,Hotel Bookings,Join Date\n';
        
        report.data.forEach(provider => {
            csv += `${provider.name},${provider.email},${provider.primary_role},${provider.verification_status},${provider.bookingStats.totalBookings},${provider.bookingStats.generalBookings},${provider.bookingStats.foodBookings},${provider.bookingStats.eventBookings},${provider.bookingStats.hotelBookings},${provider.createdAt}\n`;
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=provider-report.csv');
        return res.send(csv);
    } catch (error) {
        console.error('Error generating provider CSV:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating provider CSV report'
        });
    }
};

export default {
    generateUserReport,
    generateBookingReport,
    generateProviderReport
};