const express = require('express');
const { body, validationResult } = require('express-validator');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { authenticateToken, requireApprovedRole, optionalAuth } = require('../middleware/auth');
const { uploadMultiple } = require('../middleware/upload');
const { uploadMultipleToCloudinary } = require('../utils/cloudinary');

const router = express.Router();

// @route   GET /api/v1/rooms
// @desc    Get rooms for hotel manager or all available rooms
// @access  Private (Hotel Manager) / Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      location = '',
      from = '',
      to = '',
      guests = '',
      min_price = '',
      max_price = '',
      sort = 'created_at'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = {};

    // If authenticated hotel manager, show their rooms only
    if (req.user && req.user.hasRole('hotel_manager')) {
      query.hotel_manager_id = req.user._id;
    } else {
      // For public access, only show available rooms
      query.is_available = true;
    }

    // Search by room type or description
    if (search) {
      query.$or = [
        { room_type: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by capacity
    if (guests) {
      query.capacity = { $gte: parseInt(guests) };
    }

    // Filter by price range
    if (min_price || max_price) {
      query.price_per_night = {};
      if (min_price) query.price_per_night.$gte = parseFloat(min_price);
      if (max_price) query.price_per_night.$lte = parseFloat(max_price);
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'price_asc':
        sortObj.price_per_night = 1;
        break;
      case 'price_desc':
        sortObj.price_per_night = -1;
        break;
      case 'capacity_asc':
        sortObj.capacity = 1;
        break;
      case 'capacity_desc':
        sortObj.capacity = -1;
        break;
      default:
        sortObj.created_at = -1;
    }

    const rooms = await Room.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const total = await Room.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: rooms,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms'
    });
  }
});

// @route   GET /api/v1/rooms/available
// @desc    Check room availability for specific dates
// @access  Public
router.get('/available', async (req, res) => {
  try {
    const { from, to, guests = 1 } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        message: 'Check-in and check-out dates are required'
      });
    }

    const checkIn = new Date(from);
    const checkOut = new Date(to);

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Find rooms that meet capacity requirements
    let query = {
      is_available: true,
      capacity: { $gte: parseInt(guests) }
    };

    const rooms = await Room.find(query);

    // Check availability for each room
    const availableRooms = [];
    for (const room of rooms) {
      const isAvailable = await room.isAvailableForDates(checkIn, checkOut);
      if (isAvailable) {
        availableRooms.push(room);
      }
    }

    res.json({
      success: true,
      data: availableRooms,
      message: `${availableRooms.length} rooms available for your dates`
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check availability'
    });
  }
});

// @route   GET /api/v1/rooms/stats
// @desc    Get room statistics for hotel manager
// @access  Private (Hotel Manager only)
router.get('/stats', authenticateToken, requireApprovedRole('hotel_manager'), async (req, res) => {
  try {
    const managerId = req.user._id;

    const [
      totalRooms,
      availableRooms,
      totalBookings,
      monthlyRevenue
    ] = await Promise.all([
      Room.countDocuments({ hotel_manager_id: managerId }),
      Room.countDocuments({ 
        hotel_manager_id: managerId,
        is_available: true
      }),
      Booking.countDocuments({ 
        room_id: { $in: await Room.find({ hotel_manager_id: managerId }).distinct('_id') }
      }),
      // Calculate monthly revenue (simplified)
      0 // Placeholder
    ]);

    res.json({
      success: true,
      data: {
        totalRooms,
        availableRooms,
        totalBookings,
        monthlyRevenue
      }
    });
  } catch (error) {
    console.error('Get room stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// @route   GET /api/v1/rooms/bookings
// @desc    Get bookings for hotel manager's rooms
// @access  Private (Hotel Manager only)
router.get('/bookings', authenticateToken, requireApprovedRole('hotel_manager'), async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const limitNum = parseInt(limit);

    // Get all room IDs for this hotel manager
    const roomIds = await Room.find({ hotel_manager_id: req.user._id }).distinct('_id');

    const bookings = await Booking.find({ room_id: { $in: roomIds } })
      .sort({ created_at: -1 })
      .limit(limitNum);

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get room bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room bookings'
    });
  }
});

// @route   GET /api/v1/rooms/:id
// @desc    Get single room
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: room
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room'
    });
  }
});

// @route   POST /api/v1/rooms
// @desc    Create new room
// @access  Private (Hotel Manager only)
router.post('/', authenticateToken, requireApprovedRole('hotel_manager'), uploadMultiple('images'), [
  body('room_number').trim().isLength({ min: 1 }).withMessage('Room number is required'),
  body('room_type').trim().isLength({ min: 1 }).withMessage('Room type is required'),
  body('price_per_night').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('capacity').isInt({ min: 1, max: 10 }).withMessage('Capacity must be between 1 and 10'),
  body('description').trim().isLength({ min: 1, max: 1000 }).withMessage('Description is required and must be less than 1000 characters')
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

    const roomData = {
      ...req.body,
      hotel_manager_id: req.user._id,
      price_per_night: parseFloat(req.body.price_per_night),
      capacity: parseInt(req.body.capacity),
      is_available: req.body.is_available !== 'false'
    };

    // Parse amenities if provided as string
    if (req.body.amenities && typeof req.body.amenities === 'string') {
      roomData.amenities = req.body.amenities.split(',').map(a => a.trim());
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      try {
        const uploadResults = await uploadMultipleToCloudinary(req.files, 'tourvana/rooms');
        roomData.image_urls = uploadResults.map(result => result.url);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: 'Failed to upload room images'
        });
      }
    }

    const room = new Room(roomData);
    await room.save();

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: room
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create room'
    });
  }
});

// @route   PUT /api/v1/rooms/:id
// @desc    Update room
// @access  Private (Hotel Manager - own rooms only)
router.put('/:id', authenticateToken, requireApprovedRole('hotel_manager'), uploadMultiple('images'), async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if user owns this room
    if (room.hotel_manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this room'
      });
    }

    const updateData = { ...req.body };
    
    // Parse numeric fields
    if (updateData.price_per_night) updateData.price_per_night = parseFloat(updateData.price_per_night);
    if (updateData.capacity) updateData.capacity = parseInt(updateData.capacity);
    
    // Parse boolean fields
    if (updateData.is_available !== undefined) {
      updateData.is_available = updateData.is_available === 'true';
    }

    // Parse amenities
    if (updateData.amenities && typeof updateData.amenities === 'string') {
      updateData.amenities = updateData.amenities.split(',').map(a => a.trim());
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      try {
        const uploadResults = await uploadMultipleToCloudinary(req.files, 'tourvana/rooms');
        updateData.image_urls = uploadResults.map(result => result.url);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: 'Failed to upload room images'
        });
      }
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: updatedRoom
    });
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update room'
    });
  }
});

// @route   DELETE /api/v1/rooms/:id
// @desc    Delete room
// @access  Private (Hotel Manager - own rooms only)
router.delete('/:id', authenticateToken, requireApprovedRole('hotel_manager'), async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check if user owns this room
    if (room.hotel_manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this room'
      });
    }

    await Room.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete room'
    });
  }
});

// @route   POST /api/v1/rooms/book/:id
// @desc    Book a room
// @access  Private
router.post('/book/:id', authenticateToken, [
  body('check_in_date').isISO8601().withMessage('Valid check-in date is required'),
  body('check_out_date').isISO8601().withMessage('Valid check-out date is required'),
  body('guests').isInt({ min: 1 }).withMessage('Guests must be at least 1')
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

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    const { check_in_date, check_out_date, guests } = req.body;
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);

    // Check if room is available for the dates
    const isAvailable = await room.isAvailableForDates(checkIn, checkOut);
    if (!isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Room is not available for the selected dates'
      });
    }

    // Check capacity
    if (guests > room.capacity) {
      return res.status(400).json({
        success: false,
        message: `Room capacity is ${room.capacity} guests`
      });
    }

    // Create booking
    const booking = new Booking({
      room_id: room._id,
      user_id: req.user._id,
      check_in_date: checkIn,
      check_out_date: checkOut,
      guests: parseInt(guests)
    });

    await booking.calculateTotal();
    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Room booked successfully',
      data: booking
    });
  } catch (error) {
    console.error('Book room error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book room'
    });
  }
});

module.exports = router;