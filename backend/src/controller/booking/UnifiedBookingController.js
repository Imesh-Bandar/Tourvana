import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';
import FoodMenuBooking from '../../models/Booking/FoodMenuBooking.model.js';
import FoodPackageBooking from '../../models/Booking/FoodPackageBooking.model.js';
import EventTicketBooking from '../../models/Booking/EventTicketBooking.model.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import EventBooking from '../../models/Booking/EventBooking.model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Get all bookings for a tourist (unified across all booking types)
 */
export const getAllTouristBookings = async (req, res) => {
  try {
    const { status, booking_type, page = 1, limit = 20, sort_by = 'createdAt' } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 100);
    const skip = (pageNum - 1) * pageSize;

    const touristId = req.user.userId;

    // Build base filter
    const buildFilter = (type) => {
      const filter = { tourist_id: touristId };
      if (status && status !== 'all') {
        filter.status = status;
      }
      return filter;
    };

    // Determine which booking types to fetch
    const bookingTypes = booking_type && booking_type !== 'all' 
      ? [booking_type] 
      : ['tour_guide', 'food_menu', 'food_package', 'event_ticket', 'food', 'event'];

    // Fetch bookings from all relevant collections in parallel
    const bookingPromises = [];
    const typeMapping = [];

    if (bookingTypes.includes('tour_guide')) {
      bookingPromises.push(
        TourGuideBooking.find(buildFilter())
          .populate('tour_guide_id', 'name email contact_number profile_picture')
          .populate('trip_package_id', 'package_name destination')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'tour_guide', model: 'TourGuideBooking' });
    }

    if (bookingTypes.includes('food_menu')) {
      bookingPromises.push(
        FoodMenuBooking.find(buildFilter())
          .populate('provider_id', 'name email contact_number profile_picture')
          .populate('items.menu_item_id', 'name category image_url')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'food_menu', model: 'FoodMenuBooking' });
    }

    if (bookingTypes.includes('food_package')) {
      bookingPromises.push(
        FoodPackageBooking.find(buildFilter())
          .populate('provider_id', 'name email contact_number profile_picture')
          .populate('package_id', 'name description image_url')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'food_package', model: 'FoodPackageBooking' });
    }

    if (bookingTypes.includes('event_ticket')) {
      bookingPromises.push(
        EventTicketBooking.find(buildFilter())
          .populate('event_manager_id', 'name email contact_number profile_picture')
          .populate('event_id', 'title description location event_date image_url')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'event_ticket', model: 'EventTicketBooking' });
    }

    if (bookingTypes.includes('food')) {
      bookingPromises.push(
        FoodBooking.find(buildFilter())
          .populate('provider_id', 'name email contact_number profile_picture')
          .populate('package_id', 'name description')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'food', model: 'FoodBooking' });
    }

    if (bookingTypes.includes('event')) {
      bookingPromises.push(
        EventBooking.find(buildFilter())
          .populate('event_manager_id', 'name email contact_number profile_picture')
          .populate('event_id', 'title description location event_date')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'event', model: 'EventBooking' });
    }

    // Execute all queries in parallel
    const results = await Promise.all(bookingPromises);

    // Combine and format all bookings
    let allBookings = [];
    results.forEach((bookings, index) => {
      const mappedBookings = bookings.map(booking => ({
        ...booking,
        booking_type: typeMapping[index].type,
        booking_model: typeMapping[index].model
      }));
      allBookings = allBookings.concat(mappedBookings);
    });

    // Sort all bookings by creation date (or specified field)
    allBookings.sort((a, b) => {
      const dateA = new Date(a[sort_by] || a.createdAt);
      const dateB = new Date(b[sort_by] || b.createdAt);
      return dateB - dateA; // Descending order
    });

    // Apply pagination
    const totalCount = allBookings.length;
    const paginatedBookings = allBookings.slice(skip, skip + pageSize);

    // Calculate statistics
    const statistics = {
      total: totalCount,
      by_type: {},
      by_status: {
        pending: 0,
        accepted: 0,
        confirmed: 0,
        rejected: 0,
        cancelled: 0,
        completed: 0,
        other: 0
      }
    };

    allBookings.forEach(booking => {
      // Count by type
      statistics.by_type[booking.booking_type] = (statistics.by_type[booking.booking_type] || 0) + 1;

      // Count by status
      const status = booking.status;
      if (statistics.by_status.hasOwnProperty(status)) {
        statistics.by_status[status]++;
      } else {
        statistics.by_status.other++;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        bookings: paginatedBookings,
        statistics,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get all tourist bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get booking statistics for a tourist
 */
export const getTouristBookingStatistics = async (req, res) => {
  try {
    const touristId = req.user.userId;
    const { start_date, end_date } = req.query;

    const buildFilter = () => {
      const filter = { tourist_id: touristId };
      if (start_date || end_date) {
        filter.createdAt = {};
        if (start_date) filter.createdAt.$gte = new Date(start_date);
        if (end_date) filter.createdAt.$lte = new Date(end_date);
      }
      return filter;
    };

    // Count bookings by type and status in parallel
    const [
      tourGuideStats,
      foodMenuStats,
      foodPackageStats,
      eventTicketStats,
      foodStats,
      eventStats
    ] = await Promise.all([
      TourGuideBooking.aggregate([
        { $match: buildFilter() },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      FoodMenuBooking.aggregate([
        { $match: buildFilter() },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      FoodPackageBooking.aggregate([
        { $match: buildFilter() },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      EventTicketBooking.aggregate([
        { $match: buildFilter() },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      FoodBooking.aggregate([
        { $match: buildFilter() },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      EventBooking.aggregate([
        { $match: buildFilter() },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ])
    ]);

    const statistics = {
      tour_guide: { total: 0, by_status: {}, total_spent: 0 },
      food_menu: { total: 0, by_status: {}, total_spent: 0 },
      food_package: { total: 0, by_status: {}, total_spent: 0 },
      event_ticket: { total: 0, by_status: {}, total_spent: 0 },
      food: { total: 0, by_status: {}, total_spent: 0 },
      event: { total: 0, by_status: {}, total_spent: 0 }
    };

    const processStats = (stats, key) => {
      stats.forEach(item => {
        statistics[key].by_status[item._id] = item.count;
        statistics[key].total += item.count;
        statistics[key].total_spent += item.total_amount || 0;
      });
    };

    processStats(tourGuideStats, 'tour_guide');
    processStats(foodMenuStats, 'food_menu');
    processStats(foodPackageStats, 'food_package');
    processStats(eventTicketStats, 'event_ticket');
    processStats(foodStats, 'food');
    processStats(eventStats, 'event');

    // Calculate overall totals
    const overall = {
      total_bookings: Object.values(statistics).reduce((sum, type) => sum + type.total, 0),
      total_spent: Object.values(statistics).reduce((sum, type) => sum + type.total_spent, 0),
      by_type: {}
    };

    Object.keys(statistics).forEach(key => {
      overall.by_type[key] = statistics[key].total;
    });

    res.status(200).json({
      success: true,
      data: {
        statistics,
        overall
      }
    });

  } catch (error) {
    console.error('Get tourist booking statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all bookings for providers (unified across all booking types)
 */
export const getAllProviderBookings = async (req, res) => {
  try {
    const { status, booking_type, page = 1, limit = 20, sort_by = 'createdAt' } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 100);
    const skip = (pageNum - 1) * pageSize;

    const providerId = req.user.userId;
    const user = await User.findById(providerId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Build base filter
    const buildFilter = (fieldName = 'provider_id') => {
      const filter = { [fieldName]: providerId };
      if (status && status !== 'all') {
        filter.status = status;
      }
      return filter;
    };

    // Fetch bookings based on provider role
    const bookingPromises = [];
    const typeMapping = [];

    if (user.primary_role === 'tour_guide') {
      bookingPromises.push(
        TourGuideBooking.find(buildFilter('tour_guide_id'))
          .populate('tourist_id', 'name email contact_number profile_picture')
          .populate('trip_package_id', 'package_name destination')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'tour_guide', model: 'TourGuideBooking' });
    }

    if (user.primary_role === 'food_provider') {
      bookingPromises.push(
        FoodMenuBooking.find(buildFilter())
          .populate('tourist_id', 'name email contact_number profile_picture')
          .populate('items.menu_item_id', 'name category image_url')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'food_menu', model: 'FoodMenuBooking' });

      bookingPromises.push(
        FoodPackageBooking.find(buildFilter())
          .populate('tourist_id', 'name email contact_number profile_picture')
          .populate('package_id', 'name description image_url')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'food_package', model: 'FoodPackageBooking' });
    }

    if (user.primary_role === 'event_manager') {
      bookingPromises.push(
        EventTicketBooking.find(buildFilter('event_manager_id'))
          .populate('tourist_id', 'name email contact_number profile_picture')
          .populate('event_id', 'title description location event_date image_url')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'event_ticket', model: 'EventTicketBooking' });
    }

    // Execute all queries in parallel
    const results = await Promise.all(bookingPromises);

    // Combine and format all bookings
    let allBookings = [];
    results.forEach((bookings, index) => {
      const mappedBookings = bookings.map(booking => ({
        ...booking,
        booking_type: typeMapping[index].type,
        booking_model: typeMapping[index].model
      }));
      allBookings = allBookings.concat(mappedBookings);
    });

    // Sort all bookings
    allBookings.sort((a, b) => {
      const dateA = new Date(a[sort_by] || a.createdAt);
      const dateB = new Date(b[sort_by] || b.createdAt);
      return dateB - dateA;
    });

    // Apply pagination
    const totalCount = allBookings.length;
    const paginatedBookings = allBookings.slice(skip, skip + pageSize);

    res.status(200).json({
      success: true,
      data: {
        bookings: paginatedBookings,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get all provider bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

export default {
  getAllTouristBookings,
  getTouristBookingStatistics,
  getAllProviderBookings
};
