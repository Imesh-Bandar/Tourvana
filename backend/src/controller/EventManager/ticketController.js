import Ticket from '../../models/EventManager/Ticket.model.js';
import Event from '../../models/EventManager/Event.model.js';
import mongoose from 'mongoose';

/**
 * Get all tickets for the authenticated event manager
 */
export const getMyTickets = async (req, res) => {
    try {
        const managerId = req.user.id || req.user._id;
        const { event_id } = req.query;

        let filter = { manager_id: managerId };
        
        // If event_id is provided, filter by that event
        if (event_id) {
            if (!mongoose.Types.ObjectId.isValid(event_id)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid event ID format'
                });
            }
            filter.event_id = event_id;
        }

        const tickets = await Ticket.find(filter)
            .populate('event_id', 'title event_date location')
            .sort({ created_at: -1 });

        res.status(200).json({
            success: true,
            count: tickets.length,
            data: { tickets }
        });
    } catch (error) {
        console.error('Error fetching tickets:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch tickets',
            error: error.message
        });
    }
};

/**
 * Get tickets by event ID
 */
export const getTicketsByEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const managerId = req.user.id || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event ID format'
            });
        }

        // Verify the event belongs to this manager
        const event = await Event.findOne({ _id: eventId, organizer_id: managerId });
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found or unauthorized'
            });
        }

        const tickets = await Ticket.find({ event_id: eventId, manager_id: managerId });

        res.status(200).json({
            success: true,
            count: tickets.length,
            data: { tickets }
        });
    } catch (error) {
        console.error('Error fetching event tickets:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch event tickets',
            error: error.message
        });
    }
};

/**
 * Get single ticket by ID
 */
export const getTicketById = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user.id || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ticket ID format'
            });
        }

        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId })
            .populate('event_id', 'title event_date location capacity');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            data: ticket
        });
    } catch (error) {
        console.error('Error fetching ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch ticket',
            error: error.message
        });
    }
};

/**
 * Create a new ticket
 */
export const createTicket = async (req, res) => {
    try {
        const managerId = req.user.id || req.user._id;
        const {
            event_id,
            ticket_name,
            ticket_type,
            description,
            price,
            quantity,
            available_from,
            available_until,
            benefits,
            restrictions,
            is_active,
            max_per_booking,
            min_per_booking
        } = req.body;

        // Validate event_id
        if (!mongoose.Types.ObjectId.isValid(event_id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid event ID format'
            });
        }

        // Verify the event belongs to this manager
        const event = await Event.findOne({ _id: event_id, organizer_id: managerId });
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found or unauthorized'
            });
        }

        // Create ticket
        const ticket = new Ticket({
            event_id,
            manager_id: managerId,
            ticket_name,
            ticket_type,
            description,
            price,
            quantity,
            available_from,
            available_until,
            benefits,
            restrictions,
            is_active,
            max_per_booking,
            min_per_booking
        });

        await ticket.save();

        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            data: ticket
        });
    } catch (error) {
        console.error('Error creating ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create ticket',
            error: error.message
        });
    }
};

/**
 * Update a ticket
 */
export const updateTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user.id || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ticket ID format'
            });
        }

        // Find and update the ticket
        const updatedTicket = await Ticket.findOneAndUpdate(
            { _id: id, manager_id: managerId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedTicket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Ticket updated successfully',
            data: updatedTicket
        });
    } catch (error) {
        console.error('Error updating ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update ticket',
            error: error.message
        });
    }
};

/**
 * Delete a ticket
 */
export const deleteTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user.id || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ticket ID format'
            });
        }

        const deletedTicket = await Ticket.findOneAndDelete({ _id: id, manager_id: managerId });

        if (!deletedTicket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Ticket deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete ticket',
            error: error.message
        });
    }
};

/**
 * Toggle ticket availability
 */
export const toggleTicketAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user.id || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ticket ID format'
            });
        }

        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or unauthorized'
            });
        }

        ticket.is_active = !ticket.is_active;
        await ticket.save();

        res.status(200).json({
            success: true,
            message: `Ticket ${ticket.is_active ? 'activated' : 'deactivated'} successfully`,
            data: ticket
        });
    } catch (error) {
        console.error('Error toggling ticket availability:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to toggle ticket availability',
            error: error.message
        });
    }
};

/**
 * Get ticket statistics
 */
export const getTicketStatistics = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user.id || req.user._id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ticket ID format'
            });
        }

        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or unauthorized'
            });
        }

        const statistics = {
            total_quantity: ticket.quantity,
            sold_count: ticket.sold_count,
            available_quantity: ticket.available_quantity,
            revenue: ticket.sold_count * ticket.price,
            is_sold_out: ticket.is_sold_out,
            is_available: ticket.is_available
        };

        res.status(200).json({
            success: true,
            data: statistics
        });
    } catch (error) {
        console.error('Error fetching ticket statistics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch ticket statistics',
            error: error.message
        });
    }
};
