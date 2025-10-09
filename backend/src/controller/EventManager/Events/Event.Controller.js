import Event from "../../../models/Events/Event.Model.js";
import EventBooking from "../../../models/EventBookings/EventBooking.js";
import { notifyTouristsAboutNewService } from "../../../services/notificationService.js";

// Create Event (Event Manager only)
export const createEvent = async (req, res) => {
  try {
    const managerId = req.user?.id;
    
    const eventData = {
      ...req.body,
      event_manager_id: managerId || req.body.event_manager_id
    };

    const event = new Event(eventData);
    await event.save();

    // Notify all tourists about the new event
    try {
      await notifyTouristsAboutNewService(
        managerId,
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
      message: "Event created successfully", 
      data: { event } 
    });
  } catch (err) {
    console.error('Error creating event:', err);
    res.status(400).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get All Events (Public with filters)
export const getEvents = async (req, res) => {
  try {
    const { 
      category, 
      location, 
      min_price, 
      max_price, 
      status,
      page = 1,
      limit = 12 
    } = req.query;

    const filters = {};
    
    if (category) filters.category = category;
    if (location) filters.location = new RegExp(location, 'i');
    if (status) filters.status = status;
    
    if (min_price || max_price) {
      filters.ticket_price = {};
      if (min_price) filters.ticket_price.$gte = parseFloat(min_price);
      if (max_price) filters.ticket_price.$lte = parseFloat(max_price);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const events = await Event.find(filters)
      .populate('event_manager_id', 'name email business_name')
      .sort({ event_date: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Event.countDocuments(filters);

    res.json({
      success: true,
      data: {
        events,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (err) {
    console.error('Error fetching events:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get Events by Manager (for event manager dashboard)
export const getEventsByManager = async (req, res) => {
  try {
    const managerId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const filters = { event_manager_id: managerId };
    if (status) filters.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const events = await Event.find(filters)
      .sort({ event_date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Event.countDocuments(filters);

    // Get booking statistics for each event
    const eventsWithStats = await Promise.all(
      events.map(async (event) => {
        const bookingCount = await EventBooking.countDocuments({ event_id: event._id });
        const totalTickets = await EventBooking.aggregate([
          { $match: { event_id: event._id } },
          { $group: { _id: null, total: { $sum: '$number_of_tickets' } } }
        ]);
        
        return {
          ...event.toObject(),
          booking_count: bookingCount,
          tickets_sold: totalTickets[0]?.total || 0
        };
      })
    );

    res.json({
      success: true,
      data: {
        events: eventsWithStats,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (err) {
    console.error('Error fetching manager events:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get Event by ID
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('event_manager_id', 'name email business_name contact_number');
    
    if (!event) {
      return res.status(404).json({ 
        success: false,
        error: "Event not found" 
      });
    }

    // Get booking statistics
    const bookingCount = await EventBooking.countDocuments({ event_id: event._id });
    const totalTickets = await EventBooking.aggregate([
      { $match: { event_id: event._id } },
      { $group: { _id: null, total: { $sum: '$number_of_tickets' } } }
    ]);

    const eventData = {
      ...event.toObject(),
      booking_count: bookingCount,
      tickets_sold: totalTickets[0]?.total || 0,
      tickets_available: event.max_attendees - (totalTickets[0]?.total || 0)
    };

    res.json({
      success: true,
      data: { event: eventData }
    });
  } catch (err) {
    console.error('Error fetching event:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Update Event (Event Manager only)
export const updateEvent = async (req, res) => {
  try {
    const managerId = req.user?.id;
    const { id } = req.params;

    // Check if event belongs to the manager
    const event = await Event.findOne({ 
      _id: id, 
      event_manager_id: managerId 
    });

    if (!event) {
      return res.status(404).json({ 
        success: false,
        error: "Event not found or unauthorized" 
      });
    }

    const updated = await Event.findByIdAndUpdate(
      id, 
      req.body, 
      { new: true, runValidators: true }
    ).populate('event_manager_id', 'name email business_name');
    
    res.json({ 
      success: true,
      message: "Event updated successfully", 
      data: { event: updated }
    });
  } catch (err) {
    console.error('Error updating event:', err);
    res.status(400).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Delete Event (Event Manager only)
export const deleteEvent = async (req, res) => {
  try {
    const managerId = req.user?.id;
    const { id } = req.params;

    // Check if event belongs to the manager
    const event = await Event.findOne({ 
      _id: id, 
      event_manager_id: managerId 
    });

    if (!event) {
      return res.status(404).json({ 
        success: false,
        error: "Event not found or unauthorized" 
      });
    }

    // Check if there are any bookings
    const bookingCount = await EventBooking.countDocuments({ event_id: id });
    if (bookingCount > 0) {
      return res.status(400).json({ 
        success: false,
        error: "Cannot delete event with existing bookings. Please cancel all bookings first." 
      });
    }

    await Event.findByIdAndDelete(id);
    
    res.json({ 
      success: true,
      message: "Event deleted successfully" 
    });
  } catch (err) {
    console.error('Error deleting event:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get Events by Status (Public)
export const getEventsByStatus = async (req, res) => {
  try {
    const now = new Date();
    let filter = {};

    if (req.params.type === "upcoming") {
      filter = { event_date: { $gt: now }, status: 'active' };
    } else if (req.params.type === "ongoing") {
      filter = { start_time: { $lte: now }, end_time: { $gte: now }, status: 'active' };
    } else if (req.params.type === "past") {
      filter = { end_time: { $lt: now } };
    }

    const events = await Event.find(filter)
      .populate('event_manager_id', 'name business_name')
      .sort({ event_date: 1 });
    
    res.json({
      success: true,
      data: { events }
    });
  } catch (err) {
    console.error('Error fetching events by status:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};

// Get Event Statistics (Event Manager only)
export const getEventStatistics = async (req, res) => {
  try {
    const managerId = req.user.id;
    const { event_id } = req.params;

    // Verify event belongs to manager
    const event = await Event.findOne({ 
      _id: event_id, 
      event_manager_id: managerId 
    });

    if (!event) {
      return res.status(404).json({ 
        success: false,
        error: "Event not found or unauthorized" 
      });
    }

    // Get booking statistics
    const bookings = await EventBooking.find({ event_id });
    
    const stats = {
      total_bookings: bookings.length,
      confirmed_bookings: bookings.filter(b => b.status === 'confirmed').length,
      checked_in: bookings.filter(b => b.status === 'checked_in').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      total_tickets_sold: bookings.reduce((sum, b) => sum + b.number_of_tickets, 0),
      total_revenue: bookings
        .filter(b => ['confirmed', 'checked_in'].includes(b.status))
        .reduce((sum, b) => sum + b.total_amount, 0),
      tickets_available: event.max_attendees - bookings.reduce((sum, b) => sum + b.number_of_tickets, 0)
    };

    res.json({
      success: true,
      data: { stats }
    });
  } catch (err) {
    console.error('Error fetching event statistics:', err);
    res.status(500).json({ 
      success: false,
      error: err.message 
    });
  }
};
