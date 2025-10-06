import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';
import FoodMenuBooking from '../../models/Booking/FoodMenuBooking.model.js';
import FoodPackageBooking from '../../models/Booking/FoodPackageBooking.model.js';
import EventTicketBooking from '../../models/Booking/EventTicketBooking.model.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import EventBooking from '../../models/Booking/EventBooking.model.js';
import ProviderBooking from '../../models/Booking/ProviderBooking.model.js';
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
      : ['tour_guide', 'food_menu', 'food_package', 'event_ticket', 'food', 'event', 'provider'];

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

    if (bookingTypes.includes('provider')) {
      bookingPromises.push(
        ProviderBooking.find(buildFilter())
          .populate('provider_id', 'name email contact_number profile_picture')
          .sort({ [sort_by]: -1 })
          .lean()
      );
      typeMapping.push({ type: 'provider', model: 'ProviderBooking' });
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

/**
 * Get dashboard data for tourists (all bookings with quick stats)
 */
export const getTouristDashboard = async (req, res) => {
  try {
    const touristId = req.user.userId;
    const { page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    // Get recent bookings (last 10)
    const recentBookingsPromises = [
      TourGuideBooking.find({ tourist_id: touristId })
        .populate('tour_guide_id', 'name profile_picture')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      FoodMenuBooking.find({ tourist_id: touristId })
        .populate('provider_id', 'name profile_picture')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      FoodPackageBooking.find({ tourist_id: touristId })
        .populate('provider_id', 'name profile_picture')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      EventTicketBooking.find({ tourist_id: touristId })
        .populate('event_manager_id', 'name profile_picture')
        .populate('event_id', 'title event_date')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      ProviderBooking.find({ tourist_id: touristId })
        .populate('provider_id', 'name profile_picture')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ];

    const [tourBookings, foodMenuBookings, foodPackageBookings, eventBookings, providerBookings] = 
      await Promise.all(recentBookingsPromises);

    // Combine and format recent bookings
    let recentBookings = [];
    
    tourBookings.forEach(booking => {
      recentBookings.push({
        ...booking,
        booking_type: 'tour_guide',
        provider_name: booking.tour_guide_id?.name,
        provider_image: booking.tour_guide_id?.profile_picture
      });
    });

    foodMenuBookings.forEach(booking => {
      recentBookings.push({
        ...booking,
        booking_type: 'food_menu',
        provider_name: booking.provider_id?.name,
        provider_image: booking.provider_id?.profile_picture
      });
    });

    foodPackageBookings.forEach(booking => {
      recentBookings.push({
        ...booking,
        booking_type: 'food_package',
        provider_name: booking.provider_id?.name,
        provider_image: booking.provider_id?.profile_picture
      });
    });

    eventBookings.forEach(booking => {
      recentBookings.push({
        ...booking,
        booking_type: 'event_ticket',
        provider_name: booking.event_manager_id?.name,
        provider_image: booking.event_manager_id?.profile_picture,
        event_title: booking.event_id?.title,
        event_date: booking.event_id?.event_date
      });
    });

    providerBookings.forEach(booking => {
      recentBookings.push({
        ...booking,
        booking_type: booking.provider_type || 'provider',
        provider_name: booking.provider_id?.name,
        provider_image: booking.provider_id?.profile_picture,
        booking_number: booking.booking_reference || `PB${booking._id.toString().slice(-8)}`,
        total_amount: booking.final_price || booking.estimated_price
      });
    });

    // Sort by creation date
    recentBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    recentBookings = recentBookings.slice(0, 10);

    // Get statistics
    const statsPromises = [
      TourGuideBooking.aggregate([
        { $match: { tourist_id: touristId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      FoodMenuBooking.aggregate([
        { $match: { tourist_id: touristId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      FoodPackageBooking.aggregate([
        { $match: { tourist_id: touristId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      EventTicketBooking.aggregate([
        { $match: { tourist_id: touristId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
      ]),
      ProviderBooking.aggregate([
        { $match: { tourist_id: touristId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: { $ifNull: ['$final_price', '$estimated_price'] } } } }
      ])
    ];

    const [tourStats, foodMenuStats, foodPackageStats, eventStats, providerStats] = 
      await Promise.all(statsPromises);

    // Process statistics
    const processStats = (stats) => {
      const result = { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0, total_spent: 0 };
      stats.forEach(stat => {
        result.total += stat.count;
        result.total_spent += stat.total_amount || 0;
        if (result.hasOwnProperty(stat._id)) {
          result[stat._id] = stat.count;
        }
      });
      return result;
    };

    const statistics = {
      tour_guide: processStats(tourStats),
      food_menu: processStats(foodMenuStats),
      food_package: processStats(foodPackageStats),
      event_ticket: processStats(eventStats),
      provider: processStats(providerStats)
    };

    // Calculate overall stats
    const overallStats = {
      total_bookings: Object.values(statistics).reduce((sum, stat) => sum + stat.total, 0),
      total_spent: Object.values(statistics).reduce((sum, stat) => sum + stat.total_spent, 0),
      pending_bookings: Object.values(statistics).reduce((sum, stat) => sum + stat.pending, 0),
      confirmed_bookings: Object.values(statistics).reduce((sum, stat) => sum + stat.confirmed, 0),
      completed_bookings: Object.values(statistics).reduce((sum, stat) => sum + stat.completed, 0)
    };

    res.status(200).json({
      success: true,
      data: {
        recent_bookings: recentBookings,
        statistics,
        overall_stats: overallStats
      }
    });

  } catch (error) {
    console.error('Get tourist dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get dashboard data for providers (bookings they need to manage)
 */
export const getProviderDashboard = async (req, res) => {
  try {
    const providerId = req.user.userId;
    const user = await User.findById(providerId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let bookingsPromises = [];
    let statsPromises = [];

    // Get bookings based on provider role
    if (user.primary_role === 'tour_guide') {
      bookingsPromises.push(
        TourGuideBooking.find({ tour_guide_id: providerId })
          .populate('tourist_id', 'name email profile_picture')
          .populate('trip_package_id', 'package_name')
          .sort({ createdAt: -1 })
          .limit(10)
          .lean()
      );
      
      statsPromises.push(
        TourGuideBooking.aggregate([
          { $match: { tour_guide_id: providerId } },
          { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
        ])
      );
    }

    if (user.primary_role === 'food_provider') {
      bookingsPromises.push(
        FoodMenuBooking.find({ provider_id: providerId })
          .populate('tourist_id', 'name email profile_picture')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
      );
      
      bookingsPromises.push(
        FoodPackageBooking.find({ provider_id: providerId })
          .populate('tourist_id', 'name email profile_picture')
          .populate('package_id', 'name')
          .sort({ createdAt: -1 })
          .limit(5)
          .lean()
      );

      statsPromises.push(
        FoodMenuBooking.aggregate([
          { $match: { provider_id: providerId } },
          { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
        ])
      );

      statsPromises.push(
        FoodPackageBooking.aggregate([
          { $match: { provider_id: providerId } },
          { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
        ])
      );
    }

    if (user.primary_role === 'event_manager') {
      bookingsPromises.push(
        EventTicketBooking.find({ event_manager_id: providerId })
          .populate('tourist_id', 'name email profile_picture')
          .populate('event_id', 'title event_date')
          .sort({ createdAt: -1 })
          .limit(10)
          .lean()
      );

      statsPromises.push(
        EventTicketBooking.aggregate([
          { $match: { event_manager_id: providerId } },
          { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: '$total_amount' } } }
        ])
      );
    }

    // Always include ProviderBooking collection for all provider types
    bookingsPromises.push(
      ProviderBooking.find({ provider_id: providerId })
        .populate('tourist_id', 'name email contact_number profile_picture')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    );
    typeMapping.push({ type: 'provider_booking', model: 'ProviderBooking' });

    statsPromises.push(
      ProviderBooking.aggregate([
        { $match: { provider_id: providerId } },
        { $group: { _id: '$status', count: { $sum: 1 }, total_amount: { $sum: { $ifNull: ['$final_price', '$estimated_price'] } } } }
      ])
    );

    const [bookingResults, statsResults] = await Promise.all([
      Promise.all(bookingsPromises),
      Promise.all(statsPromises)
    ]);

    // Format bookings
    let allBookings = [];
    let bookingIndex = 0;

    if (user.primary_role === 'tour_guide') {
      const tourBookings = bookingResults[bookingIndex++] || [];
      tourBookings.forEach(booking => {
        allBookings.push({
          ...booking,
          booking_type: 'tour_guide',
          tourist_name: booking.tourist_id?.name,
          tourist_email: booking.tourist_id?.email
        });
      });
    }

    if (user.primary_role === 'food_provider') {
      const foodMenuBookings = bookingResults[bookingIndex++] || [];
      const foodPackageBookings = bookingResults[bookingIndex++] || [];
      
      foodMenuBookings.forEach(booking => {
        allBookings.push({
          ...booking,
          booking_type: 'food_menu',
          tourist_name: booking.tourist_id?.name,
          tourist_email: booking.tourist_id?.email
        });
      });

      foodPackageBookings.forEach(booking => {
        allBookings.push({
          ...booking,
          booking_type: 'food_package',
          tourist_name: booking.tourist_id?.name,
          tourist_email: booking.tourist_id?.email,
          package_name: booking.package_id?.name
        });
      });
    }

    if (user.primary_role === 'event_manager') {
      const eventBookings = bookingResults[bookingIndex++] || [];
      eventBookings.forEach(booking => {
        allBookings.push({
          ...booking,
          booking_type: 'event_ticket',
          tourist_name: booking.tourist_id?.name,
          tourist_email: booking.tourist_id?.email,
          event_title: booking.event_id?.title,
          event_date: booking.event_id?.event_date
        });
      });
    }

    // Process ProviderBooking collection (always included)
    const providerBookings = bookingResults[bookingIndex++] || [];
    providerBookings.forEach(booking => {
      allBookings.push({
        ...booking,
        booking_type: booking.provider_type || 'provider_booking',
        tourist_name: booking.tourist_id?.name,
        tourist_email: booking.tourist_id?.email,
        booking_number: booking.booking_reference || `PB${booking._id.toString().slice(-8)}`,
        total_amount: booking.final_price || booking.estimated_price,
        status: booking.status
      });
    });

    // Sort bookings by creation date
    allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Process statistics
    const processStats = (stats) => {
      const result = { 
        total: 0, 
        pending: 0, 
        accepted: 0, 
        confirmed: 0, 
        rejected: 0, 
        completed: 0, 
        cancelled: 0, 
        total_revenue: 0 
      };
      stats.forEach(stat => {
        result.total += stat.count;
        result.total_revenue += stat.total_amount || 0;
        if (result.hasOwnProperty(stat._id)) {
          result[stat._id] = stat.count;
        }
      });
      return result;
    };

    let combinedStats = { 
      total: 0, 
      pending: 0, 
      accepted: 0, 
      confirmed: 0, 
      rejected: 0, 
      completed: 0, 
      cancelled: 0, 
      total_revenue: 0 
    };

    statsResults.forEach(stats => {
      const processed = processStats(stats);
      Object.keys(processed).forEach(key => {
        combinedStats[key] += processed[key];
      });
    });

    res.status(200).json({
      success: true,
      data: {
        recent_bookings: allBookings,
        statistics: combinedStats,
        provider_role: user.primary_role
      }
    });

  } catch (error) {
    console.error('Get provider dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

export default {
  getAllTouristBookings,
  getTouristBookingStatistics,
  getAllProviderBookings,
  getTouristDashboard,
  getProviderDashboard
};
