import EventModel from '../../models/EventManager/EventModel.js';
import EventBookingModel from '../../models/EventManager/EventBookingModel.js';
import mongoose from 'mongoose';

/**
 * @desc    Create new event
 * @route   POST /api/v1/Event-Manager
 * @access  Private (Event Manager only)
 */
export const createEvent = async (req, res, next) => {
  try {
    // Add the manager_id to request body
    req.body.manager_id = req.user._id;

    const event = await EventModel.create(req.body);

    res.status(201).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create event',
      error: error.message
    });
  }
};

/**
 * @desc    Get all events for a manager
 * @route   GET /api/v1/Event-Manager/my/events
 * @access  Private (Event Manager only)
 */
export const getManagerEvents = async (req, res, next) => {
  try {
    const {
      is_public,
      upcoming,
      status,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { manager_id: req.user._id };

    // Filter by is_public if provided
    if (is_public !== undefined) {
      filter.is_public = is_public === 'true';
    }

    // Filter upcoming events (event_date > now)
    if (upcoming === 'true') {
      filter.event_date = { $gt: new Date() };
    }

    // Filter by status if provided
    if (status) {
      filter.status = status;
    }

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const events = await EventModel.find(filter)
      .sort({ event_date: 1 })
      .skip(skip)
      .limit(pageSize);

    const total = await EventModel.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: events.length,
      pagination: {
        totalPages: Math.ceil(total / pageSize),
        currentPage: pageNum,
        pageSize,
        total
      },
      data: {
        events
      }
    });
  } catch (error) {
    console.error('Error getting manager events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve events',
      error: error.message
    });
  }
};

/**
 * @desc    Get all events (for admin purposes)
 * @route   GET /api/v1/Event-Manager/events
 * @access  Private (Admin only)
 */
export const getAllEvents = async (req, res, next) => {
  try {
    // Check if the request is for /events path which could conflict with other routes
    if (req.path === '/events') {
      return getManagerEvents(req, res, next);
    }

    const {
      page = 1,
      limit = 10
    } = req.query;

    const pageNum = parseInt(page);
    const pageSize = parseInt(limit);
    const skip = (pageNum - 1) * pageSize;

    const events = await EventModel.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize);

    const total = await EventModel.countDocuments();

    res.status(200).json({
      success: true,
      count: events.length,
      pagination: {
        totalPages: Math.ceil(total / pageSize),
        currentPage: pageNum,
        pageSize,
        total
      },
      data: {
        events
      }
    });
  } catch (error) {
    console.error('Error getting all events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve events',
      error: error.message
    });
  }
};

/**
 * @desc    Get a single event by ID
 * @route   GET /api/v1/Event-Manager/:id
 * @access  Public/Private (depending on event visibility)
 */
export const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if id is 'events' and handle it differently
    if (id === 'events') {
      return getAllEvents(req, res, next);
    }

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format'
      });
    }

    const event = await EventModel.findById(id)
      .populate('manager_id', 'name email profile_picture business_name');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if event is private and requester is not the manager
    if (!event.is_public &&
      (!req.user || req.user._id.toString() !== event.manager_id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this event'
      });
    }

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Error getting event by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve event',
      error: error.message
    });
  }
};

/**
 * @desc    Update an event
 * @route   PUT /api/v1/Event-Manager/:id
 * @access  Private (Event Manager only)
 */
export const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format'
      });
    }

    let event = await EventModel.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (event.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }

    // Update event
    event = await EventModel.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update event',
      error: error.message
    });
  }
};

/**
 * @desc    Delete an event
 * @route   DELETE /api/v1/Event-Manager/:id
 * @access  Private (Event Manager only)
 */
export const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format'
      });
    }

    const event = await EventModel.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (event.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }

    // Check if there are any bookings
    const bookingsCount = await EventBookingModel.countDocuments({ event_id: event._id });
    if (bookingsCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete event with active bookings'
      });
    }

    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  }
  catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete event',
      error: error.message
    });
  }
};

/**
 * @desc    Get public events (for tourists)
 * @route   GET /api/v1/Event-Manager/public
 * @access  Public
 */
export const getPublicEvents = async (req, res) => {
  try {
    // Extract query parameters directly from req.query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const location = req.query.location;
    const category = req.query.category;
    const date_from = req.query.date_from;
    const date_to = req.query.date_to;
    const price_min = req.query.price_min;
    const price_max = req.query.price_max;
    
    const skip = (page - 1) * limit;
    
    // Build query filters
    const filter = { status: 'published' };
    
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    
    if (category) {
      filter.category = { $regex: category, $options: 'i' };
    }
    
    // Date filters
    if (date_from || date_to) {
      filter.event_date = {};
      if (date_from) filter.event_date.$gte = new Date(date_from);
      if (date_to) filter.event_date.$lte = new Date(date_to);
    }
    
    // Price filters
    if (price_min || price_max) {
      filter.ticket_price = {};
      if (price_min) filter.ticket_price.$gte = Number(price_min);
      if (price_max) filter.ticket_price.$lte = Number(price_max);
    }

    // Import Event model dynamically to avoid circular dependencies
    const { default: Event } = await import('../../models/EventManager/Event.model.js');
    
    const [events, totalEvents] = await Promise.all([
      Event.find(filter)
        .sort({ event_date: 1 })
        .skip(skip)
        .limit(limit)
        .populate('event_manager_id', 'name roles'),
      Event.countDocuments(filter)
    ]);
    
    res.status(200).json({
      success: true,
      message: "Public events retrieved successfully",
      data: {
        events,
        pagination: {
          total: totalEvents,
          page: page,
          pageSize: limit,
          totalPages: Math.ceil(totalEvents / limit)
        }
      }
    });
  } catch (error) {
    console.error("Error getting public events:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving public events",
      error: error.message
    });
  }
};

/**
 * @desc    Get public event by ID - accessible to all users without authentication
 * @route   GET /api/v1/Event-Manager/public/:id
 * @access  Public
 */
export const getPublicEventById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Import Event model dynamically to avoid circular dependencies
    const { default: Event } = await import('../../models/EventManager/Event.model.js');
    
    const event = await Event.findOne({ 
      _id: id,
      status: 'published' 
    }).populate('event_manager_id', 'name email roles');
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found"
      });
    }
    
    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error("Error getting public event details:", error);
    res.status(500).json({
      success: false,
      message: "Error retrieving event details",
      error: error.message
    });
  }
};

/**
 * @desc    Get event statistics (bookings, revenue, etc.)
 * @route   GET /api/v1/Event-Manager/:id/statistics
 * @access  Private (Event Manager only)
 */
export const getEventStatistics = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID format'
      });
    }

    const event = await EventModel.findById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check ownership
    if (event.manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view these statistics'
      });
    }

    // Get bookings count and status breakdown
    const bookings = await EventBookingModel.find({ event_id: event._id });

    const stats = {
      total_bookings: bookings.length,
      total_tickets: bookings.reduce((acc, booking) => acc + booking.number_of_tickets, 0),
      total_revenue: bookings.reduce((acc, booking) => acc + booking.total_amount, 0),
      bookings_by_status: {
        pending: bookings.filter(b => b.status === 'pending').length,
        confirmed: bookings.filter(b => b.status === 'confirmed').length,
        completed: bookings.filter(b => b.status === 'completed').length,
        cancelled: bookings.filter(b => b.status === 'cancelled').length
      },
      capacity_percentage: (event.capacity > 0)
        ? ((event.sold_tickets / event.capacity) * 100).toFixed(2)
        : 0,
      tickets_remaining: event.capacity - event.sold_tickets
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting event statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve event statistics',
      error: error.message
    });
  }
};

export default {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getPublicEvents,
  getManagerEvents,
  getEventStatistics,
  getPublicEventById
};
 