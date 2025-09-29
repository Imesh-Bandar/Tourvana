const express = require('express');
const { body, validationResult } = require('express-validator');
const Event = require('../models/Event');
const { authenticateToken, requireApprovedRole, optionalAuth } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');

const router = express.Router();

// @route   GET /api/v1/events
// @desc    Get all events (public)
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      category = '',
      location = '',
      from = '',
      to = '',
      featured = '',
      sort = 'event_date'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    let query = { is_active: true };

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by category
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by date range
    if (from || to) {
      query.event_date = {};
      if (from) query.event_date.$gte = new Date(from);
      if (to) query.event_date.$lte = new Date(to);
    }

    // Filter featured events
    if (featured === 'true') {
      query.is_featured = true;
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'price_asc':
        sortObj.price = 1;
        break;
      case 'price_desc':
        sortObj.price = -1;
        break;
      case 'newest':
        sortObj.created_at = -1;
        break;
      case 'rating_desc':
        sortObj.rating = -1;
        break;
      default:
        sortObj.event_date = 1;
    }

    const events = await Event.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: events,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events'
    });
  }
});

// @route   GET /api/v1/events/manager
// @desc    Get events for current event manager
// @access  Private (Event Manager only)
router.get('/manager', authenticateToken, requireApprovedRole('event_manager'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = ''
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = { manager_id: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const events = await Event.find(query)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: events,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Get manager events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events'
    });
  }
});

// @route   GET /api/v1/events/stats
// @desc    Get event statistics for manager
// @access  Private (Event Manager only)
router.get('/stats', authenticateToken, requireApprovedRole('event_manager'), async (req, res) => {
  try {
    const managerId = req.user._id;
    const now = new Date();

    const [
      totalEvents,
      upcomingEvents,
      totalBookings,
      totalRevenue
    ] = await Promise.all([
      Event.countDocuments({ manager_id: managerId }),
      Event.countDocuments({ 
        manager_id: managerId,
        event_date: { $gte: now },
        is_active: true
      }),
      // These would need to be calculated from bookings
      0, // Placeholder
      0  // Placeholder
    ]);

    res.json({
      success: true,
      data: {
        totalEvents,
        upcomingEvents,
        totalBookings,
        totalRevenue
      }
    });
  } catch (error) {
    console.error('Get event stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// @route   GET /api/v1/events/:id
// @desc    Get single event
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event'
    });
  }
});

// @route   POST /api/v1/events
// @desc    Create new event
// @access  Private (Event Manager only)
router.post('/', authenticateToken, requireApprovedRole('event_manager'), uploadSingle('image'), [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
  body('description').trim().isLength({ min: 1, max: 2000 }).withMessage('Description is required and must be less than 2000 characters'),
  body('event_date').isISO8601().withMessage('Valid event date is required'),
  body('start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid start time is required (HH:MM format)'),
  body('end_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid end time is required (HH:MM format)'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('category').trim().isLength({ min: 1 }).withMessage('Category is required')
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

    const eventData = {
      ...req.body,
      manager_id: req.user._id,
      price: parseFloat(req.body.price),
      capacity: parseInt(req.body.capacity),
      is_featured: req.body.is_featured === 'true',
      is_active: req.body.is_active !== 'false' // Default to true unless explicitly false
    };

    // Handle image upload
    if (req.file) {
      try {
        const uploadResult = await uploadToCloudinary(req.file.buffer, 'tourvana/events');
        eventData.image_url = uploadResult.url;
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: 'Failed to upload event image'
        });
      }
    }

    const event = new Event(eventData);
    await event.save();

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create event'
    });
  }
});

// @route   PUT /api/v1/events/:id
// @desc    Update event
// @access  Private (Event Manager - own events only)
router.put('/:id', authenticateToken, requireApprovedRole('event_manager'), uploadSingle('image'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if user owns this event
    if (event.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }

    const updateData = { ...req.body };
    
    // Parse numeric fields
    if (updateData.price) updateData.price = parseFloat(updateData.price);
    if (updateData.capacity) updateData.capacity = parseInt(updateData.capacity);
    
    // Parse boolean fields
    if (updateData.is_featured !== undefined) {
      updateData.is_featured = updateData.is_featured === 'true';
    }
    if (updateData.is_active !== undefined) {
      updateData.is_active = updateData.is_active === 'true';
    }

    // Handle image upload
    if (req.file) {
      try {
        const uploadResult = await uploadToCloudinary(req.file.buffer, 'tourvana/events');
        updateData.image_url = uploadResult.url;
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: 'Failed to upload event image'
        });
      }
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: updatedEvent
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update event'
    });
  }
});

// @route   DELETE /api/v1/events/:id
// @desc    Delete event
// @access  Private (Event Manager - own events only)
router.delete('/:id', authenticateToken, requireApprovedRole('event_manager'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if user owns this event
    if (event.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete event'
    });
  }
});

module.exports = router;