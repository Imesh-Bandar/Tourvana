const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Room = require('../models/Room');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/v1/bookings/user/:userId
// @desc    Get bookings for a specific user
// @access  Private
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Users can only see their own bookings, unless they're admin
    if (req.user._id.toString() !== userId && req.user.primary_role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these bookings'
      });
    }

    const bookings = await Booking.find({ user_id: userId })
      .sort({ created_at: -1 });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings'
    });
  }
});

// @route   GET /api/v1/bookings/event/:eventId
// @desc    Get bookings for a specific event
// @access  Private (Event Manager only)
router.get('/event/:eventId', authenticateToken, async (req, res) => {
  try {
    const { eventId } = req.params;

    // Verify the event belongs to the current user (event manager)
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.manager_id.toString() !== req.user._id.toString() && req.user.primary_role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these bookings'
      });
    }

    const bookings = await Booking.find({ event_id: eventId })
      .sort({ created_at: -1 });

    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get event bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch event bookings'
    });
  }
});

// @route   POST /api/v1/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', authenticateToken, [
  body('event_id').optional().isMongoId().withMessage('Invalid event ID'),
  body('room_id').optional().isMongoId().withMessage('Invalid room ID'),
  body('check_in_date').optional().isISO8601().withMessage('Valid check-in date is required for room bookings'),
  body('check_out_date').optional().isISO8601().withMessage('Valid check-out date is required for room bookings'),
  body('guests').optional().isInt({ min: 1 }).withMessage('Guests must be at least 1'),
  body('attendees').optional().isInt({ min: 1 }).withMessage('Attendees must be at least 1')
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

    const bookingData = {
      ...req.body,
      user_id: req.user._id
    };

    const booking = new Booking(bookingData);

    // Calculate total amount
    await booking.calculateTotal();

    await booking.save();

    // Update event registered count if it's an event booking
    if (booking.event_id) {
      const event = await Event.findById(booking.event_id);
      if (event) {
        await event.updateRegisteredCount();
      }
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking'
    });
  }
});

// @route   PUT /api/v1/bookings/:id
// @desc    Update booking status
// @access  Private (Provider or Admin)
router.put('/:id', authenticateToken, [
  body('status').isIn(['pending', 'approved', 'rejected', 'cancelled']).withMessage('Invalid status')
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

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    let authorized = false;

    if (req.user.primary_role === 'admin') {
      authorized = true;
    } else if (booking.event_id) {
      // For event bookings, check if user is the event manager
      const event = await Event.findById(booking.event_id);
      if (event && event.manager_id.toString() === req.user._id.toString()) {
        authorized = true;
      }
    } else if (booking.room_id) {
      // For room bookings, check if user is the hotel manager
      const room = await Room.findById(booking.room_id);
      if (room && room.hotel_manager_id.toString() === req.user._id.toString()) {
        authorized = true;
      }
    } else if (booking.user_id.toString() === req.user._id.toString()) {
      // Users can cancel their own bookings
      if (req.body.status === 'cancelled') {
        authorized = true;
      }
    }

    if (!authorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking'
      });
    }

    booking.status = req.body.status;
    await booking.save();

    // Update event registered count if status changed
    if (booking.event_id) {
      const event = await Event.findById(booking.event_id);
      if (event) {
        await event.updateRegisteredCount();
      }
    }

    res.json({
      success: true,
      message: 'Booking updated successfully',
      data: booking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update booking'
    });
  }
});

// @route   DELETE /api/v1/bookings/:id
// @desc    Cancel/Delete booking
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Users can only cancel their own bookings
    if (booking.user_id.toString() !== req.user._id.toString() && req.user.primary_role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    await booking.cancel(req.user._id, 'Cancelled by user');

    // Update event registered count
    if (booking.event_id) {
      const event = await Event.findById(booking.event_id);
      if (event) {
        await event.updateRegisteredCount();
      }
    }

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking'
    });
  }
});

module.exports = router;