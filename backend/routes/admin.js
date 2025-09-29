const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Event = require('../models/Event');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// Apply admin role requirement to all routes
router.use(requireRole('admin'));

// @route   GET /api/v1/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      pendingVerifications,
      approvedProviders,
      rejectedApplications,
      totalEvents,
      totalHotels,
      totalBookings
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ verification_status: 'pending' }),
      User.countDocuments({ verification_status: 'verified', primary_role: { $ne: 'customer' } }),
      User.countDocuments({ verification_status: 'rejected' }),
      Event.countDocuments(),
      User.countDocuments({ primary_role: 'hotel_manager', verification_status: 'verified' }),
      Booking.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        pendingVerifications,
        approvedProviders,
        rejectedApplications,
        totalEvents,
        totalHotels,
        totalBookings
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// @route   GET /api/v1/admin/users
// @desc    Get all users with filtering
// @access  Private (Admin only)
router.get('/users', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      provider = '',
      status = ''
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    let query = {};

    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by provider type
    if (provider) {
      query.primary_role = provider;
    }

    // Filter by verification status
    if (status) {
      query.verification_status = status;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users'
    });
  }
});

// @route   GET /api/v1/admin/users/pending-verification
// @desc    Get users pending verification
// @access  Private (Admin only)
router.get('/users/pending-verification', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      provider = ''
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = { verification_status: 'pending' };

    // Filter by provider type
    if (provider) {
      query.primary_role = provider;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Get pending users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending users'
    });
  }
});

// @route   GET /api/v1/admin/users/recent
// @desc    Get recent users
// @access  Private (Admin only)
router.get('/users/recent', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const limitNum = parseInt(limit);

    const users = await User.find()
      .select('-password')
      .sort({ created_at: -1 })
      .limit(limitNum);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get recent users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent users'
    });
  }
});

// @route   GET /api/v1/admin/users/:userId
// @desc    Get single user details
// @access  Private (Admin only)
router.get('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user details'
    });
  }
});

// @route   PUT /api/v1/admin/users/verify/:providerType
// @desc    Approve or reject a provider
// @access  Private (Admin only)
router.put('/users/verify/:providerType', [
  body('userId').isMongoId().withMessage('Invalid user ID'),
  body('approved').isBoolean().withMessage('Approved must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { providerType } = req.params;
    const { userId, approved } = req.body;

    const validProviderTypes = ['event_manager', 'hotel_manager', 'food_provider', 'tour_guide'];
    if (!validProviderTypes.includes(providerType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid provider type'
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.primary_role !== providerType) {
      return res.status(400).json({
        success: false,
        message: 'User role does not match provider type'
      });
    }

    // Update verification status
    const updateData = {
      verification_status: approved ? 'verified' : 'rejected'
    };

    // Update role-specific approval status
    if (user.roles && user.roles[providerType]) {
      updateData[`roles.${providerType}.approval_status`] = approved ? 'approved' : 'rejected';
      updateData[`roles.${providerType}.approved_by`] = req.user._id;
      updateData[`roles.${providerType}.approval_date`] = new Date();
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: `User ${approved ? 'approved' : 'rejected'} successfully`,
      data: updatedUser
    });
  } catch (error) {
    console.error('Verify user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify user'
    });
  }
});

// @route   PUT /api/v1/admin/users/verify/:providerType/documents
// @desc    Approve or reject provider documents
// @access  Private (Admin only)
router.put('/users/verify/:providerType/documents', [
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('comments').optional().isString().withMessage('Comments must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { providerType } = req.params;
    const { status, comments } = req.body;

    // This is a placeholder for document verification
    // In a real implementation, you would update document status in the database

    res.json({
      success: true,
      message: `Documents ${status} successfully`,
      data: {
        status,
        comments,
        reviewed_by: req.user._id,
        reviewed_at: new Date()
      }
    });
  } catch (error) {
    console.error('Verify documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify documents'
    });
  }
});

// @route   PUT /api/v1/admin/users/:userId/status
// @desc    Update user status (activate/deactivate)
// @access  Private (Admin only)
router.put('/users/:userId/status', [
  body('is_active').isBoolean().withMessage('is_active must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { userId } = req.params;
    const { is_active } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { is_active },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: `User ${is_active ? 'activated' : 'deactivated'} successfully`,
      data: user
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user status'
    });
  }
});

module.exports = router;