/**
 * Admin controller for user management
 * Handles user verification, approval, and management
 */

import User from '../../models/Auth/User.Model.js';
import RoomBooking from '../../models/Hotel_Manager/RoomBooking.Model.js';
import Booking from '../../models/Booking/Booking.Model.js';
import FoodOrder from '../../models/Food/FoodOrder.Model.js';
import EventBooking from '../../models/EventBookings/EventBookings.Model.js';

/**
 * Get all pending verifications
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPendingVerifications = async (req, res) => {
  try {
    const { provider_type } = req.params;
    const { page = 1, limit = 10, full = false } = req.query;
    
    // Build query based on provider type
    let query = {
      verification_status: 'pending'
    };

    // Filter by specific provider type if not 'all'
    if (provider_type && provider_type !== 'all') {
      query.primary_role = provider_type;
    } else {
      // Exclude tourists and admins from pending verifications
      query.primary_role = { $nin: ['tourist', 'admin'] };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get total count for pagination
    const total = await User.countDocuments(query);
    
    // Get users with pagination
    const users = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ created_at: -1 });

    // Format response based on 'full' parameter
    const formattedUsers = users.map(user => {
      if (full === 'true' || full === true) {
        // Return complete user data
        return {
          id: user._id,
          name: user.name,
          email: user.email,
          contact_number: user.contact_number,
          profile_picture: user.profile_picture,
          primary_role: user.primary_role,
          verification_status: user.verification_status,
          created_at: user.created_at,
          role_data: user.roles[user.primary_role] || {}
        };
      } else {
        // Return minimal data
        return {
          id: user._id,
          name: user.name,
          email: user.email,
          primary_role: user.primary_role,
          created_at: user.created_at
        };
      }
    });

    res.status(200).json({
      success: true,
      data: formattedUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get pending verifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending verifications',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Get user role count statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserRoleCount = async (req, res) => {
  try {
    const roleStats = await User.aggregate([
      {
        $group: {
          _id: '$primary_role',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          role: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    // Get verification status counts
    const verificationStats = await User.aggregate([
      {
        $match: {
          primary_role: { $nin: ['tourist', 'admin'] }
        }
      },
      {
        $group: {
          _id: '$verification_status',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          status: '$_id',
          count: 1,
          _id: 0
        }
      }
    ]);

    // Get approval status for service providers
    const approvalStats = await User.aggregate([
      {
        $match: {
          primary_role: { $in: ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'] }
        }
      },
      {
        $group: {
          _id: {
            role: '$primary_role',
            status: {
              $switch: {
                branches: [
                  { case: { $eq: ['$roles.tour_guide.approval_status', 'approved'] }, then: 'approved' },
                  { case: { $eq: ['$roles.food_provider.approval_status', 'approved'] }, then: 'approved' },
                  { case: { $eq: ['$roles.event_manager.approval_status', 'approved'] }, then: 'approved' },
                  { case: { $eq: ['$roles.hotel_manager.approval_status', 'approved'] }, then: 'approved' },
                  { case: { $eq: ['$roles.tour_guide.approval_status', 'rejected'] }, then: 'rejected' },
                  { case: { $eq: ['$roles.food_provider.approval_status', 'rejected'] }, then: 'rejected' },
                  { case: { $eq: ['$roles.event_manager.approval_status', 'rejected'] }, then: 'rejected' },
                  { case: { $eq: ['$roles.hotel_manager.approval_status', 'rejected'] }, then: 'rejected' }
                ],
                default: 'pending'
              }
            }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    // Format stats
    const stats = {
      total_users: await User.countDocuments(),
      roles: roleStats.reduce((acc, stat) => {
        acc[stat.role] = stat.count;
        return acc;
      }, {}),
      verification: verificationStats.reduce((acc, stat) => {
        acc[stat.status] = stat.count;
        return acc;
      }, {}),
      approval_by_role: {}
    };

    // Format approval stats by role
    approvalStats.forEach(stat => {
      if (!stats.approval_by_role[stat._id.role]) {
        stats.approval_by_role[stat._id.role] = {
          approved: 0,
          pending: 0,
          rejected: 0
        };
      }
      stats.approval_by_role[stat._id.role][stat._id.status] = stat.count;
    });

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Get user role count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Verify a service provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const verifyServiceProvider = async (req, res) => {
  try {
    const { provider_type } = req.params;
    const { user_ids, action = 'verify' } = req.body;
    
    if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user IDs to verify'
      });
    }

    // Validate provider type
    const validProviderTypes = ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'];
    if (provider_type !== 'all' && !validProviderTypes.includes(provider_type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider type'
      });
    }

    // Build query
    let query = {
      _id: { $in: user_ids }
    };
    
    if (provider_type !== 'all') {
      query.primary_role = provider_type;
    } else {
      query.primary_role = { $in: validProviderTypes };
    }

    // Update verification status
    const updateResult = await User.updateMany(
      query,
      {
        $set: {
          verification_status: action === 'reject' ? 'rejected' : 'verified'
        }
      }
    );

    res.status(200).json({
      success: true,
      message: `Successfully ${action === 'reject' ? 'rejected' : 'verified'} ${updateResult.modifiedCount} provider(s)`,
      modified_count: updateResult.modifiedCount
    });

  } catch (error) {
    console.error('Verify service provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify service provider',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Approve or reject a service provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const approveProvider = async (req, res) => {
  try {
    const { provider_id } = req.params;
    const { action = 'approve', comments = '', rejection_reason = '' } = req.body;
    const adminId = req.user._id;

    // Find the provider
    const provider = await User.findById(provider_id);
    
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Check if user is a service provider
    const validProviderTypes = ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'];
    if (!validProviderTypes.includes(provider.primary_role)) {
      return res.status(400).json({
        success: false,
        message: 'User is not a service provider'
      });
    }

    const role = provider.primary_role;
    const roleKey = role.replace('-', '_');
    
    // Update approval status based on role
    if (action === 'approve') {
      provider.roles[roleKey].approval_status = 'approved';
      provider.roles[roleKey].approval_date = new Date();
      provider.roles[roleKey].approved_by = adminId;
      provider.roles[roleKey].approval_comments = comments;
      provider.verification_status = 'verified';
    } else if (action === 'reject') {
      provider.roles[roleKey].approval_status = 'rejected';
      provider.roles[roleKey].rejection_date = new Date();
      provider.roles[roleKey].rejection_reason = rejection_reason || 'Not specified';
      provider.verification_status = 'rejected';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "approve" or "reject"'
      });
    }

    await provider.save();

    res.status(200).json({
      success: true,
      message: `Provider ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      data: {
        id: provider._id,
        name: provider.name,
        email: provider.email,
        role: provider.primary_role,
        approval_status: provider.roles[roleKey].approval_status
      }
    });

  } catch (error) {
    console.error('Approve provider error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update provider status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Get all users with filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getAllUsers = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      role, 
      status, 
      search,
      sort_by = 'created_at',
      sort_order = 'desc'
    } = req.query;

    // Build query
    let query = {};
    
    if (role && role !== 'all') {
      query.primary_role = role;
    }
    
    if (status && status !== 'all') {
      if (status === 'active') {
        query.is_active = true;
      } else if (status === 'inactive') {
        query.is_active = false;
      } else if (status === 'verified') {
        query.verification_status = 'verified';
      } else if (status === 'pending') {
        query.verification_status = 'pending';
      } else if (status === 'rejected') {
        query.verification_status = 'rejected';
      }
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get total count
    const total = await User.countDocuments(query);
    
    // Build sort object
    const sortObj = {};
    sortObj[sort_by] = sort_order === 'asc' ? 1 : -1;
    
    // Get users
    const users = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort(sortObj)
      .select('-password_hash');

    // Format users
    const formattedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      contact_number: user.contact_number,
      profile_picture: user.profile_picture,
      primary_role: user.primary_role,
      is_active: user.is_active,
      verification_status: user.verification_status,
      created_at: user.created_at,
      last_login: user.last_login
    }));

    res.status(200).json({
      success: true,
      data: formattedUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Get user details by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserDetails = async (req, res) => {
  try {
    const { user_id } = req.params;
    
    const user = await User.findById(user_id).select('-password_hash');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Format user data with role-specific information
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      contact_number: user.contact_number,
      profile_picture: user.profile_picture,
      primary_role: user.primary_role,
      is_active: user.is_active,
      verification_status: user.verification_status,
      created_at: user.created_at,
      last_login: user.last_login,
      role_data: user.roles[user.primary_role] || {}
    };

    res.status(200).json({
      success: true,
      data: userData
    });

  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
    });
  }
};

/**
 * Get user bookings (admin view)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserBookings = async (req, res) => {
  try {
    const { user_id } = req.params;
    const { type, status, page = 1, limit = 10 } = req.query;

    // Verify user exists
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const skip = (page - 1) * limit;
    const bookings = {};

    // Get hotel bookings
    if (!type || type === 'hotel') {
      const hotelBookings = await RoomBooking.find({
        guest: user_id,
        ...(status && { status })
      })
      .populate('room hotel_manager')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ booking_date: -1 });

      bookings.hotelBookings = hotelBookings;
    }

    // Get tour guide bookings
    if (!type || type === 'tour') {
      const tourBookings = await Booking.find({
        customer: user_id,
        service_type: 'tour_guide',
        ...(status && { status })
      })
      .populate('provider')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ booking_date: -1 });

      bookings.tourBookings = tourBookings;
    }

    // Get food orders
    if (!type || type === 'food') {
      const foodOrders = await FoodOrder.find({
        tourist_id: user_id,
        ...(status && { status })
      })
      .populate('provider_id')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ order_date: -1 });

      bookings.foodOrders = foodOrders;
    }

    // Get event bookings
    if (!type || type === 'event') {
      const eventBookings = await EventBooking.find({
        tourist_id: user_id,
        ...(status && { status })
      })
      .populate('event_id')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ booking_date: -1 });

      bookings.eventBookings = eventBookings;
    }

    res.status(200).json({
      success: true,
      message: 'User bookings retrieved successfully',
      data: bookings,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user bookings',
      error: error.message
    });
  }
};