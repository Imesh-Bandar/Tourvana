import ProviderBooking from '../../models/Booking/ProviderBooking.model.js';
import Notification from '../../models/Notification/Notification.model.js';
import User from '../../models/Auth/User.Model.js';

// Helper function to create notification
const createNotification = async (userId, type, title, message, bookingId = null, metadata = {}) => {
  try {
    const notification = new Notification({
      user_id: userId,
      type,
      title,
      message,
      booking_id: bookingId,
      metadata
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const touristId = req.user.id; // From auth middleware
    const bookingData = req.body;

    // Validate provider exists
    const provider = await User.findById(bookingData.provider_id);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Validate provider type matches
    if (provider.primary_role !== bookingData.provider_type) {
      return res.status(400).json({
        success: false,
        message: 'Provider type mismatch'
      });
    }

    // Create booking
    const booking = new ProviderBooking({
      tourist_id: touristId,
      provider_id: bookingData.provider_id,
      provider_type: bookingData.provider_type,
      booking_date: bookingData.booking_date,
      start_time: bookingData.start_time,
      end_time: bookingData.end_time,
      number_of_people: bookingData.number_of_people,
      contact_name: bookingData.contact_name,
      contact_email: bookingData.contact_email,
      contact_phone: bookingData.contact_phone,
      special_requests: bookingData.special_requests || '',
      location: bookingData.location || '',
      estimated_price: bookingData.estimated_price || 0,
      service_details: bookingData.service_details || {}
    });

    await booking.save();

    // Create notification for provider
    await createNotification(
      bookingData.provider_id,
      'booking_request',
      'New Booking Request',
      `You have received a new booking request from ${bookingData.contact_name} for ${new Date(bookingData.booking_date).toLocaleDateString()}.`,
      booking._id,
      {
        tourist_name: bookingData.contact_name,
        booking_date: bookingData.booking_date,
        number_of_people: bookingData.number_of_people
      }
    );

    // Update notification flag
    booking.notification_sent = true;
    await booking.save();

    // Populate tourist and provider details
    await booking.populate('tourist_id', 'name email profile_picture');
    await booking.populate('provider_id', 'name email profile_picture');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
};

// Get all bookings for a tourist
export const getTouristBookings = async (req, res) => {
  try {
    const touristId = req.user.id;
    const { status, provider_type, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = { tourist_id: touristId };
    if (status) filter.status = status;
    if (provider_type) filter.provider_type = provider_type;

    // Get total count
    const totalCount = await ProviderBooking.countDocuments(filter);

    // Get bookings with pagination
    const bookings = await ProviderBooking.find(filter)
      .populate('provider_id', 'name email profile_picture primary_role roles')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        pageSize: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching tourist bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Get all bookings for a provider
export const getProviderBookings = async (req, res) => {
  try {
    const providerId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = { provider_id: providerId };
    if (status) filter.status = status;

    // Get total count
    const totalCount = await ProviderBooking.countDocuments(filter);

    // Get bookings with pagination
    const bookings = await ProviderBooking.find(filter)
      .populate('tourist_id', 'name email profile_picture contact_number')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        pageSize: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching provider bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const booking = await ProviderBooking.findById(id)
      .populate('tourist_id', 'name email profile_picture contact_number')
      .populate('provider_id', 'name email profile_picture primary_role roles');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is authorized to view this booking
    if (booking.tourist_id._id.toString() !== userId && booking.provider_id._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking',
      error: error.message
    });
  }
};

// Provider approves booking
export const approveBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;
    const { provider_response, final_price } = req.body;

    const booking = await ProviderBooking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the provider for this booking
    if (booking.provider_id.toString() !== providerId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to approve this booking'
      });
    }

    // Check if booking can be approved
    if (!booking.canBeModifiedByProvider()) {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be approved at this stage'
      });
    }

    // Update booking status
    booking.status = 'approved';
    booking.provider_response = provider_response || 'Your booking has been approved!';
    booking.response_date = new Date();
    if (final_price) {
      booking.final_price = final_price;
    }

    await booking.save();

    // Populate for notification
    await booking.populate('provider_id', 'name email');

    // Create notification for tourist
    await createNotification(
      booking.tourist_id,
      'booking_approved',
      'Booking Approved',
      `Your booking with ${booking.provider_id.name} has been approved! ${provider_response || ''}`,
      booking._id,
      {
        provider_name: booking.provider_id.name,
        booking_date: booking.booking_date,
        final_price: booking.final_price
      }
    );

    // Re-populate for response
    await booking.populate('tourist_id', 'name email profile_picture');

    res.status(200).json({
      success: true,
      message: 'Booking approved successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error approving booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve booking',
      error: error.message
    });
  }
};

// Provider rejects booking
export const rejectBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const providerId = req.user.id;
    const { provider_response } = req.body;

    const booking = await ProviderBooking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the provider for this booking
    if (booking.provider_id.toString() !== providerId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to reject this booking'
      });
    }

    // Check if booking can be rejected
    if (!booking.canBeModifiedByProvider()) {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be rejected at this stage'
      });
    }

    // Update booking status
    booking.status = 'rejected';
    booking.provider_response = provider_response || 'Your booking has been rejected.';
    booking.response_date = new Date();

    await booking.save();

    // Populate for notification
    await booking.populate('provider_id', 'name email');

    // Create notification for tourist
    await createNotification(
      booking.tourist_id,
      'booking_rejected',
      'Booking Rejected',
      `Your booking with ${booking.provider_id.name} has been rejected. ${provider_response || ''}`,
      booking._id,
      {
        provider_name: booking.provider_id.name,
        booking_date: booking.booking_date,
        reason: provider_response
      }
    );

    // Re-populate for response
    await booking.populate('tourist_id', 'name email profile_picture');

    res.status(200).json({
      success: true,
      message: 'Booking rejected successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error rejecting booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject booking',
      error: error.message
    });
  }
};

// Tourist cancels booking
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const touristId = req.user.id;

    const booking = await ProviderBooking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the tourist for this booking
    if (booking.tourist_id.toString() !== touristId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be cancelled at this stage'
      });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save();

    // Populate for notification
    await booking.populate('tourist_id', 'name email');

    // Create notification for provider
    await createNotification(
      booking.provider_id,
      'booking_cancelled',
      'Booking Cancelled',
      `${booking.tourist_id.name} has cancelled their booking for ${new Date(booking.booking_date).toLocaleDateString()}.`,
      booking._id,
      {
        tourist_name: booking.tourist_id.name,
        booking_date: booking.booking_date
      }
    );

    // Re-populate for response
    await booking.populate('provider_id', 'name email profile_picture primary_role');

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: error.message
    });
  }
};

// Get booking statistics for provider dashboard
export const getProviderBookingStats = async (req, res) => {
  try {
    const providerId = req.user.id;

    const stats = await ProviderBooking.aggregate([
      { $match: { provider_id: providerId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format stats
    const formattedStats = {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      cancelled: 0,
      completed: 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
      formattedStats.total += stat.count;
    });

    res.status(200).json({
      success: true,
      data: formattedStats
    });
  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch booking statistics',
      error: error.message
    });
  }
};

// Get role-specific bookings for providers
export const getRoleSpecificBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.primary_role;
    const { status, page = 1, limit = 10, booking_type } = req.query;

    // Build filter based on user role
    let filter = {};

    if (userRole === 'tourist') {
      filter.tourist_id = userId;
    } else {
      // For providers (tour_guide, food_provider, event_manager, hotel_manager)
      filter.provider_id = userId;
      if (booking_type) {
        filter.provider_type = booking_type;
      } else {
        filter.provider_type = userRole;
      }
    }

    if (status) filter.status = status;

    // Get total count
    const totalCount = await ProviderBooking.countDocuments(filter);

    // Get bookings with pagination
    let populateFields = [];
    if (userRole === 'tourist') {
      populateFields = [
        { path: 'provider_id', select: 'name email profile_picture primary_role roles business_name location' }
      ];
    } else {
      populateFields = [
        { path: 'tourist_id', select: 'name email profile_picture contact_number' }
      ];
    }

    const bookings = await ProviderBooking.find(filter)
      .populate(populateFields)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / limit),
        totalCount,
        pageSize: parseInt(limit)
      },
      userRole,
      filter: filter
    });
  } catch (error) {
    console.error('Error fetching role-specific bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Get dashboard statistics for any role
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.primary_role;

    let filter = {};
    if (userRole === 'tourist') {
      filter.tourist_id = userId;
    } else {
      filter.provider_id = userId;
      filter.provider_type = userRole;
    }

    // Get basic stats
    const stats = await ProviderBooking.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { $sum: '$final_price' }
        }
      }
    ]);

    // Get recent bookings count
    const recentBookingsCount = await ProviderBooking.countDocuments({
      ...filter,
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
    });

    // Format stats
    const formattedStats = {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      cancelled: 0,
      completed: 0,
      totalRevenue: 0,
      recentBookings: recentBookingsCount
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
      formattedStats.total += stat.count;
      formattedStats.totalRevenue += stat.totalRevenue || 0;
    });

    // Role-specific calculations
    if (userRole !== 'tourist') {
      formattedStats.activeBookings = formattedStats.approved;
      formattedStats.pendingApproval = formattedStats.pending;
    } else {
      formattedStats.activeBookings = formattedStats.approved + formattedStats.pending;
      formattedStats.totalSpent = formattedStats.totalRevenue;
    }

    res.status(200).json({
      success: true,
      data: formattedStats,
      userRole
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};

// Update booking status (for providers)
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, provider_response, final_price } = req.body;
    const providerId = req.user.id;

    const booking = await ProviderBooking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user is the provider for this booking
    if (booking.provider_id.toString() !== providerId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to update this booking'
      });
    }

    // Validate status transition
    const validTransitions = {
      'pending': ['approved', 'rejected'],
      'approved': ['completed', 'cancelled'],
      'rejected': [],
      'cancelled': [],
      'completed': []
    };

    if (!validTransitions[booking.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${booking.status} to ${status}`
      });
    }

    // Update booking
    booking.status = status;
    booking.response_date = new Date();

    if (provider_response) {
      booking.provider_response = provider_response;
    }

    if (final_price && status === 'approved') {
      booking.final_price = final_price;
    }

    await booking.save();

    // Create notification for tourist
    const notificationMessages = {
      'approved': 'Your booking has been approved!',
      'rejected': 'Your booking has been rejected.',
      'completed': 'Your booking has been completed.',
      'cancelled': 'Your booking has been cancelled.'
    };

    await booking.populate('provider_id', 'name email');

    await createNotification(
      booking.tourist_id,
      `booking_${status}`,
      `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      `${notificationMessages[status]} ${provider_response || ''}`,
      booking._id,
      {
        provider_name: booking.provider_id.name,
        booking_date: booking.booking_date,
        status: status
      }
    );

    // Populate for response
    await booking.populate('tourist_id', 'name email profile_picture');

    res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      data: booking
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking status',
      error: error.message
    });
  }
};