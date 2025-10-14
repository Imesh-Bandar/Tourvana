// import EventModel from '../../models/EventManager/EventModel.js';
// import EventBookingModel from '../../models/EventManager/EventBookingModel.js';
// import mongoose from 'mongoose';
// import Event from '../../models/Event/Event.model.js';
// import { notifyTouristsAboutNewService } from '../../services/notificationService.js';

// /**
//  * @desc    Create new event
//  * @route   POST /api/v1/Event-Manager
//  * @access  Private (Event Manager only)
//  */
// export const createEvent = async (req, res, next) => {
//   try {
//     // Add the manager_id to request body
//     req.body.manager_id = req.user._id;

//     const event = await EventModel.create(req.body);

//     // Notify all tourists about the new event
//     try {
//       await notifyTouristsAboutNewService(
//         req.user._id,
//         'event',
//         event.title,
//         event._id,
//         {
//           event_type: event.event_type,
//           event_date: event.event_date,
//           location: event.location,
//           ticket_price: event.ticket_price
//         }
//       );
//     } catch (notificationError) {
//       console.error('Failed to send notifications for new event:', notificationError);
//       // Don't fail the creation if notification fails
//     }

//     res.status(201).json({
//       success: true,
//       data: event
//     });
//   } catch (error) {
//     console.error('Error creating event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create event',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Get all events for a manager
//  * @route   GET /api/v1/Event-Manager/my/events
//  * @access  Private (Event Manager only)
//  */
// export const getManagerEvents = async (req, res, next) => {
//   try {
//     const {
//       is_public,
//       upcoming,
//       status,
//       page = 1,
//       limit = 10
//     } = req.query;

//     const filter = { manager_id: req.user._id };

//     // Filter by is_public if provided
//     if (is_public !== undefined) {
//       filter.is_public = is_public === 'true';
//     }

//     // Filter upcoming events (event_date > now)
//     if (upcoming === 'true') {
//       filter.event_date = { $gt: new Date() };
//     }

//     // Filter by status if provided
//     if (status) {
//       filter.status = status;
//     }

//     const pageNum = parseInt(page);
//     const pageSize = parseInt(limit);
//     const skip = (pageNum - 1) * pageSize;

//     const events = await EventModel.find(filter)
//       .sort({ event_date: 1 })
//       .skip(skip)
//       .limit(pageSize);

//     const total = await EventModel.countDocuments(filter);

//     res.status(200).json({
//       success: true,
//       count: events.length,
//       pagination: {
//         totalPages: Math.ceil(total / pageSize),
//         currentPage: pageNum,
//         pageSize,
//         total
//       },
//       data: {
//         events
//       }
//     });
//   } catch (error) {
//     console.error('Error getting manager events:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to retrieve events',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Get all events (for admin purposes)
//  * @route   GET /api/v1/Event-Manager/events
//  * @access  Private (Admin only)
//  */
// export const getAllEvents = async (req, res, next) => {
//   try {
//     // Check if the request is for /events path which could conflict with other routes
//     if (req.path === '/events') {
//       return getManagerEvents(req, res, next);
//     }

//     const {
//       page = 1,
//       limit = 10
//     } = req.query;

//     const pageNum = parseInt(page);
//     const pageSize = parseInt(limit);
//     const skip = (pageNum - 1) * pageSize;

//     const events = await EventModel.find()
//       .sort({ createdAt: -1 })
//       .skip(skip)
//       .limit(pageSize);

//     const total = await EventModel.countDocuments();

//     res.status(200).json({
//       success: true,
//       count: events.length,
//       pagination: {
//         totalPages: Math.ceil(total / pageSize),
//         currentPage: pageNum,
//         pageSize,
//         total
//       },
//       data: {
//         events
//       }
//     });
//   } catch (error) {
//     console.error('Error getting all events:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to retrieve events',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Get a single event by ID
//  * @route   GET /api/v1/Event-Manager/:id
//  * @access  Public/Private (depending on event visibility)
//  */
// export const getEventById = async (req, res, next) => {
//   try {
//     const { id } = req.params;

//     // Check if id is 'events' and handle it differently
//     if (id === 'events') {
//       return getAllEvents(req, res, next);
//     }

//     // Validate ObjectId
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid event ID format'
//       });
//     }

//     const event = await EventModel.findById(id)
//       .populate('manager_id', 'name email profile_picture business_name');

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     // Check if event is private and requester is not the manager
//     if (!event.is_public &&
//       (!req.user || req.user._id.toString() !== event.manager_id.toString())) {
//       return res.status(403).json({
//         success: false,
//         message: 'Access denied to this event'
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: event
//     });
//   } catch (error) {
//     console.error('Error getting event by ID:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to retrieve event',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Update an event
//  * @route   PUT /api/v1/Event-Manager/:id
//  * @access  Private (Event Manager only)
//  */
// export const updateEvent = async (req, res, next) => {
//   try {
//     const { id } = req.params;

//     // Validate ObjectId
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid event ID format'
//       });
//     }

//     let event = await EventModel.findById(id);

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     // Check ownership
//     if (event.manager_id.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: 'Not authorized to update this event'
//       });
//     }

//     // Update event
//     event = await EventModel.findByIdAndUpdate(id, req.body, {
//       new: true,
//       runValidators: true
//     });

//     res.status(200).json({
//       success: true,
//       data: event
//     });
//   } catch (error) {
//     console.error('Error updating event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to update event',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Delete an event
//  * @route   DELETE /api/v1/Event-Manager/:id
//  * @access  Private (Event Manager only)
//  */
// export const deleteEvent = async (req, res, next) => {
//   try {
//     const { id } = req.params;

//     // Validate ObjectId
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid event ID format'
//       });
//     }

//     const event = await EventModel.findById(id);

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     // Check ownership
//     if (event.manager_id.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: 'Not authorized to delete this event'
//       });
//     }

//     // Check if there are any bookings
//     const bookingsCount = await EventBookingModel.countDocuments({ event_id: event._id });
//     if (bookingsCount > 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Cannot delete event with active bookings'
//       });
//     }

//     await event.deleteOne();

//     res.status(200).json({
//       success: true,
//       message: 'Event deleted successfully'
//     });
//   }
//   catch (error) {
//     console.error('Error deleting event:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to delete event',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Get public events (for tourists)
//  * @route   GET /api/v1/Event-Manager/public
//  * @access  Public
//  */
// export const getPublicEvents = async (req, res) => {
//   try {
//     const events = await Event.find({ is_active: true })
//       .populate('event_manager_id', 'name email roles')
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       data: { events }
//     });
//   } catch (error) {
//     console.error('Error getting public events:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Error fetching events',
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Get public event by ID - accessible to all users without authentication
//  * @route   GET /api/v1/Event-Manager/public/:id
//  * @access  Public
//  */
// export const getPublicEventById = async (req, res) => {
//   try {
//     const { id } = req.params;

//     // Import Event model dynamically to avoid circular dependencies
//     const { default: Event } = await import('../../models/EventManager/Event.model.js');

//     const event = await Event.findOne({
//       _id: id,
//       status: 'published'
//     }).populate('event_manager_id', 'name email roles');

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: "Event not found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       data: event
//     });
//   } catch (error) {
//     console.error("Error getting public event details:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error retrieving event details",
//       error: error.message
//     });
//   }
// };

// /**
//  * @desc    Get event statistics (bookings, revenue, etc.)
//  * @route   GET /api/v1/Event-Manager/:id/statistics
//  * @access  Private (Event Manager only)
//  */
// export const getEventStatistics = async (req, res, next) => {
//   try {
//     const { id } = req.params;

//     // Validate ObjectId
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: 'Invalid event ID format'
//       });
//     }

//     const event = await EventModel.findById(id);

//     if (!event) {
//       return res.status(404).json({
//         success: false,
//         message: 'Event not found'
//       });
//     }

//     // Check ownership
//     if (event.manager_id.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: 'Not authorized to view these statistics'
//       });
//     }

//     // Get bookings count and status breakdown
//     const bookings = await EventBookingModel.find({ event_id: event._id });

//     const stats = {
//       total_bookings: bookings.length,
//       total_tickets: bookings.reduce((acc, booking) => acc + booking.number_of_tickets, 0),
//       total_revenue: bookings.reduce((acc, booking) => acc + booking.total_amount, 0),
//       bookings_by_status: {
//         pending: bookings.filter(b => b.status === 'pending').length,
//         confirmed: bookings.filter(b => b.status === 'confirmed').length,
//         completed: bookings.filter(b => b.status === 'completed').length,
//         cancelled: bookings.filter(b => b.status === 'cancelled').length
//       },
//       capacity_percentage: (event.capacity > 0)
//         ? ((event.sold_tickets / event.capacity) * 100).toFixed(2)
//         : 0,
//       tickets_remaining: event.capacity - event.sold_tickets
//     };

//     res.status(200).json({
//       success: true,
//       data: stats
//     });
//   } catch (error) {
//     console.error('Error getting event statistics:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to retrieve event statistics',
//       error: error.message
//     });
//   }
// };
































import EventModel from '../../models/EventManager/EventModel.js';
import EventBookingModel from '../../models/EventManager/EventBookingModel.js';
import mongoose from 'mongoose';
import Event from '../../models/Event/Event.model.js';
import { notifyTouristsAboutNewService } from '../../services/notificationService.js';

/**
 * Helper function to transform form data to model format
 */
const transformEventData = (formData) => {
  const transformed = { ...formData };

  // Map image_url to cover_image
  if (formData.image_url) {
    transformed.cover_image = formData.image_url;
    delete transformed.image_url;
  }

  // Map price to ticket_price
  if (formData.price !== undefined) {
    transformed.ticket_price = parseFloat(formData.price) || 0;
    delete transformed.price;
  }

  // Convert duration_hours to duration (minutes)
  if (formData.duration_hours !== undefined) {
    transformed.duration = parseInt(formData.duration_hours) * 60 || 60;
    delete transformed.duration_hours;
  }

  // Map event_time to start_time if needed
  if (formData.event_time && !formData.start_time) {
    transformed.start_time = formData.event_time;
    delete transformed.event_time;
  }

  // Ensure numeric fields are properly converted
  if (formData.capacity) {
    transformed.capacity = parseInt(formData.capacity);
  }

  // Handle status based on is_active
  if (formData.is_active !== undefined) {
    transformed.status = formData.is_active ? 'published' : 'draft';
  }

  return transformed;
};

/**
 * @desc    Create new event
 * @route   POST /api/v1/events
 * @access  Private (Event Manager only)
 */
export const createEvent = async (req, res, next) => {
  try {
    // Transform the data to match model schema
    const eventData = transformEventData(req.body);

    // Add the manager_id
    eventData.manager_id = req.user._id;

    const event = await EventModel.create(eventData);

    // Notify all tourists about the new event
    try {
      await notifyTouristsAboutNewService(
        req.user._id,
        'event',
        event.title,
        event._id,
        {
          event_type: event.event_type,
          event_date: event.event_date,
          location: event.location,
          ticket_price: event.ticket_price
        }
      );
    } catch (notificationError) {
      console.error('Failed to send notifications for new event:', notificationError);
      // Don't fail the creation if notification fails
    }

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
 * @route   GET /api/v1/events/my/events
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
 * @route   GET /api/v1/events/events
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
 * @route   GET /api/v1/events/:id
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
 * @route   PUT /api/v1/events/:id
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

    // Transform the data to match model schema
    const updateData = transformEventData(req.body);

    // Update event
    event = await EventModel.findByIdAndUpdate(id, updateData, {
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
 * @route   DELETE /api/v1/events/:id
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
      // Instead of preventing deletion, we'll soft delete by marking as inactive
      // and also cancel all pending bookings
      await EventBookingModel.updateMany(
        { event_id: event._id, status: 'pending' },
        { status: 'cancelled', cancellation_reason: 'Event cancelled by manager' }
      );

      // Soft delete the event by marking it as inactive
      await EventModel.findByIdAndUpdate(id, {
        is_active: false,
        status: 'cancelled',
        deleted_at: new Date()
      });

      return res.status(200).json({
        success: true,
        message: `Event cancelled successfully. ${bookingsCount} booking(s) were affected.`
      });
    }

    // If no bookings, perform hard delete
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
 * @route   GET /api/v1/events/public
 * @access  Public
 */
export const getPublicEvents = async (req, res) => {
  try {
    const events = await Event.find({ is_active: true })
      .populate('manager_id', 'name email roles')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { events }
    });
  } catch (error) {
    console.error('Error getting public events:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message
    });
  }
};

/**
 * @desc    Get public event by ID - accessible to all users without authentication
 * @route   GET /api/v1/events/public/:id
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
    }).populate('manager_id', 'name email roles');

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
 * @route   GET /api/v1/events/:id/statistics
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

