// import Ticket from '../../models/EventManager/Ticket.model.js';
// import Event from '../../models/EventManager/Event.model.js';
// import mongoose from 'mongoose';

// /**
//  * Get all tickets for the authenticated event manager
//  */
// export const getMyTickets = async (req, res) => {
//     try {
//         const managerId = req.user.id || req.user._id;
//         const { event_id } = req.query;

//         let filter = { manager_id: managerId };
        
//         // If event_id is provided, filter by that event
//         if (event_id) {
//             if (!mongoose.Types.ObjectId.isValid(event_id)) {
//                 return res.status(400).json({
//                     success: false,
//                     message: 'Invalid event ID format'
//                 });
//             }
//             filter.event_id = event_id;
//         }

//         const tickets = await Ticket.find(filter)
//             .populate('event_id', 'title event_date location')
//             .sort({ created_at: -1 });

//         res.status(200).json({
//             success: true,
//             count: tickets.length,
//             data: { tickets }
//         });
//     } catch (error) {
//         console.error('Error fetching tickets:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch tickets',
//             error: error.message
//         });
//     }
// };

// /**
//  * Get tickets by event ID
//  */
// export const getTicketsByEvent = async (req, res) => {
//     try {
//         const { eventId } = req.params;
//         const managerId = req.user.id || req.user._id;

//         if (!mongoose.Types.ObjectId.isValid(eventId)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid event ID format'
//             });
//         }

//         // Verify the event belongs to this manager
//         const event = await Event.findOne({ _id: eventId, organizer_id: managerId });
//         if (!event) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Event not found or unauthorized'
//             });
//         }

//         const tickets = await Ticket.find({ event_id: eventId, manager_id: managerId });

//         res.status(200).json({
//             success: true,
//             count: tickets.length,
//             data: { tickets }
//         });
//     } catch (error) {
//         console.error('Error fetching event tickets:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch event tickets',
//             error: error.message
//         });
//     }
// };

// /**
//  * Get single ticket by ID
//  */
// export const getTicketById = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const managerId = req.user.id || req.user._id;

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid ticket ID format'
//             });
//         }

//         const ticket = await Ticket.findOne({ _id: id, manager_id: managerId })
//             .populate('event_id', 'title event_date location capacity');

//         if (!ticket) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Ticket not found or unauthorized'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             data: ticket
//         });
//     } catch (error) {
//         console.error('Error fetching ticket:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch ticket',
//             error: error.message
//         });
//     }
// };

// /**
//  * Create a new ticket
//  */
// export const createTicket = async (req, res) => {
//     try {
//         const managerId = req.user.id || req.user._id;
//         const {
//             event_id,
//             ticket_name,
//             ticket_type,
//             description,
//             price,
//             quantity,
//             available_from,
//             available_until,
//             benefits,
//             restrictions,
//             is_active,
//             max_per_booking,
//             min_per_booking
//         } = req.body;

//         // Validate event_id
//         if (!mongoose.Types.ObjectId.isValid(event_id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid event ID format'
//             });
//         }

//         // Verify the event belongs to this manager
//         const event = await Event.findOne({ _id: event_id, organizer_id: managerId });
//         if (!event) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Event not found or unauthorized'
//             });
//         }

//         // Create ticket
//         const ticket = new Ticket({
//             event_id,
//             manager_id: managerId,
//             ticket_name,
//             ticket_type,
//             description,
//             price,
//             quantity,
//             available_from,
//             available_until,
//             benefits,
//             restrictions,
//             is_active,
//             max_per_booking,
//             min_per_booking
//         });

//         await ticket.save();

//         res.status(201).json({
//             success: true,
//             message: 'Ticket created successfully',
//             data: ticket
//         });
//     } catch (error) {
//         console.error('Error creating ticket:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to create ticket',
//             error: error.message
//         });
//     }
// };

// /**
//  * Update a ticket
//  */
// export const updateTicket = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const managerId = req.user.id || req.user._id;

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid ticket ID format'
//             });
//         }

//         // Find and update the ticket
//         const updatedTicket = await Ticket.findOneAndUpdate(
//             { _id: id, manager_id: managerId },
//             req.body,
//             { new: true, runValidators: true }
//         );

//         if (!updatedTicket) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Ticket not found or unauthorized'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Ticket updated successfully',
//             data: updatedTicket
//         });
//     } catch (error) {
//         console.error('Error updating ticket:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to update ticket',
//             error: error.message
//         });
//     }
// };

// /**
//  * Delete a ticket
//  */
// export const deleteTicket = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const managerId = req.user.id || req.user._id;

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid ticket ID format'
//             });
//         }

//         const deletedTicket = await Ticket.findOneAndDelete({ _id: id, manager_id: managerId });

//         if (!deletedTicket) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Ticket not found or unauthorized'
//             });
//         }

//         res.status(200).json({
//             success: true,
//             message: 'Ticket deleted successfully'
//         });
//     } catch (error) {
//         console.error('Error deleting ticket:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to delete ticket',
//             error: error.message
//         });
//     }
// };

// /**
//  * Toggle ticket availability
//  */
// export const toggleTicketAvailability = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const managerId = req.user.id || req.user._id;

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid ticket ID format'
//             });
//         }

//         const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });

//         if (!ticket) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Ticket not found or unauthorized'
//             });
//         }

//         ticket.is_active = !ticket.is_active;
//         await ticket.save();

//         res.status(200).json({
//             success: true,
//             message: `Ticket ${ticket.is_active ? 'activated' : 'deactivated'} successfully`,
//             data: ticket
//         });
//     } catch (error) {
//         console.error('Error toggling ticket availability:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to toggle ticket availability',
//             error: error.message
//         });
//     }
// };

// /**
//  * Get ticket statistics
//  */
// export const getTicketStatistics = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const managerId = req.user.id || req.user._id;

//         if (!mongoose.Types.ObjectId.isValid(id)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid ticket ID format'
//             });
//         }

//         const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });

//         if (!ticket) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Ticket not found or unauthorized'
//             });
//         }

//         const statistics = {
//             total_quantity: ticket.quantity,
//             sold_count: ticket.sold_count,
//             available_quantity: ticket.available_quantity,
//             revenue: ticket.sold_count * ticket.price,
//             is_sold_out: ticket.is_sold_out,
//             is_available: ticket.is_available
//         };

//         res.status(200).json({
//             success: true,
//             data: statistics
//         });
//     } catch (error) {
//         console.error('Error fetching ticket statistics:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to fetch ticket statistics',
//             error: error.message
//         });
//     }
// };



import Ticket from '../../models/EventManager/Ticket.model.js';
import Event from '../../models/EventManager/Event.model.js';

// Get all tickets for the authenticated event manager
export const getMyTickets = async (req, res) => {
    try {
        const managerId = req.user._id;
        const { event_id } = req.query;

        let query = { manager_id: managerId };
        
        // If event_id is provided, filter by event
        if (event_id) {
            query.event_id = event_id;
        }

        const tickets = await Ticket.find(query)
            .populate('event_id', 'title location event_date')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: {
                tickets,
                count: tickets.length
            }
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

// Get tickets for a specific event
export const getTicketsByEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const managerId = req.user._id;

        // Verify the event belongs to the manager
        const event = await Event.findOne({ _id: eventId, manager_id: managerId });
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found or you do not have permission to access it'
            });
        }

        const tickets = await Ticket.find({ event_id: eventId, manager_id: managerId })
            .populate('event_id', 'title location event_date')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: {
                tickets,
                event: event,
                count: tickets.length
            }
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

// Get single ticket by ID
export const getTicketById = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user._id;

        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId })
            .populate('event_id', 'title location event_date');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or you do not have permission to access it'
            });
        }

        res.status(200).json({
            success: true,
            data: { ticket }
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

// Create a new ticket
// export const createTicket = async (req, res) => {
//     try {
//         const managerId = req.user._id;
//         const {
//             event_id,
//             ticket_name,
//             ticket_type,
//             description,
//             price,
//             quantity,
//             available_from,
//             available_until,
//             benefits,
//             restrictions,
//             is_active,
//             max_per_booking,
//             min_per_booking
//         } = req.body;

//         // Verify the event belongs to the manager
//         const event = await Event.findOne({ _id: event_id, manager_id: managerId });
//         if (!event) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Event not found or you do not have permission to create tickets for it'
//             });
//         }

//         // Validate required fields
//         if (!ticket_name || !ticket_type || price === undefined || quantity === undefined) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Missing required fields: ticket_name, ticket_type, price, quantity'
//             });
//         }

//         // Create new ticket
//         const ticket = new Ticket({
//             event_id,
//             manager_id: managerId,
//             ticket_name,
//             ticket_type,
//             description,
//             price: parseFloat(price),
//             quantity: parseInt(quantity),
//             available_from: available_from ? new Date(available_from) : new Date(),
//             available_until: available_until ? new Date(available_until) : null,
//             benefits: Array.isArray(benefits) ? benefits : [],
//             restrictions: Array.isArray(restrictions) ? restrictions : [],
//             is_active: is_active !== undefined ? is_active : true,
//             max_per_booking: max_per_booking ? parseInt(max_per_booking) : 10,
//             min_per_booking: min_per_booking ? parseInt(min_per_booking) : 1
//         });

//         await ticket.save();

//         // Populate the event details for response
//         await ticket.populate('event_id', 'title location event_date');

//         res.status(201).json({
//             success: true,
//             message: 'Ticket created successfully',
//             data: { ticket }
//         });
//     } catch (error) {
//         console.error('Error creating ticket:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to create ticket',
//             error: error.message
//         });
//     }
// };

 
export const createTicket = async (req, res) => {
    try {
        console.log('Create ticket request received');
        console.log('User:', req.user);
        console.log('Request body:', req.body);

        const managerId = req.user._id;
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

        console.log('Manager ID:', managerId);
        console.log('Event ID:', event_id);

        // Verify the event belongs to the manager
        const event = await Event.findOne({ _id: event_id, manager_id: managerId });
        console.log('Event found:', event);
        
        if (!event) {
            console.log('Event not found or unauthorized');
            return res.status(404).json({
                success: false,
                message: 'Event not found or you do not have permission to create tickets for it'
            });
        }

        // Validate required fields
        if (!ticket_name || !ticket_type || price === undefined || quantity === undefined) {
            console.log('Missing required fields');
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: ticket_name, ticket_type, price, quantity'
            });
        }

        // Process benefits and restrictions
        let processedBenefits = [];
        let processedRestrictions = [];

        if (benefits) {
            if (typeof benefits === 'string') {
                processedBenefits = benefits.split(',').map(b => b.trim()).filter(b => b);
            } else if (Array.isArray(benefits)) {
                processedBenefits = benefits;
            }
        }

        if (restrictions) {
            if (typeof restrictions === 'string') {
                processedRestrictions = restrictions.split(',').map(r => r.trim()).filter(r => r);
            } else if (Array.isArray(restrictions)) {
                processedRestrictions = restrictions;
            }
        }

        console.log('Processed benefits:', processedBenefits);
        console.log('Processed restrictions:', processedRestrictions);

        // Create new ticket
        const ticketData = {
            event_id,
            manager_id: managerId,
            ticket_name,
            ticket_type,
            description,
            price: parseFloat(price),
            quantity: parseInt(quantity),
            available_from: available_from ? new Date(available_from) : new Date(),
            available_until: available_until ? new Date(available_until) : null,
            benefits: processedBenefits,
            restrictions: processedRestrictions,
            is_active: is_active !== undefined ? is_active : true,
            max_per_booking: max_per_booking ? parseInt(max_per_booking) : 10,
            min_per_booking: min_per_booking ? parseInt(min_per_booking) : 1
        };

        console.log('Ticket data to create:', ticketData);

        const ticket = new Ticket(ticketData);
        await ticket.save();

        console.log('Ticket created successfully:', ticket);

        // Populate the event details for response
        await ticket.populate('event_id', 'title location event_date');

        res.status(201).json({
            success: true,
            message: 'Ticket created successfully',
            data: { ticket }
        });
    } catch (error) {
        console.error('Error creating ticket:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Failed to create ticket',
            error: error.message
        });
    }
};

// Add this function after getTicketStatistics
export const viewTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user._id;

        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId })
            .populate('event_id', 'title location event_date capacity description event_type');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or you do not have permission to access it'
            });
        }

        // Get additional statistics for the view
        const statistics = {
            total_quantity: ticket.quantity,
            sold_count: ticket.sold_count,
            available_quantity: ticket.available_quantity,
            revenue: ticket.sold_count * ticket.price,
            is_sold_out: ticket.is_sold_out,
            is_available: ticket.is_available,
            sales_percentage: ticket.quantity > 0 ? ((ticket.sold_count / ticket.quantity) * 100).toFixed(2) : 0
        };

        res.status(200).json({
            success: true,
            data: { 
                ticket,
                statistics,
                event: ticket.event_id
            }
        });
    } catch (error) {
        console.error('Error viewing ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to view ticket',
            error: error.message
        });
    }
};

// Update a ticket
export const updateTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user._id;
        const updateData = req.body;

        // Find the ticket and verify ownership
        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or you do not have permission to update it'
            });
        }

        // Remove fields that shouldn't be updated directly
        delete updateData.manager_id;
        delete updateData.sold_count;
        delete updateData._id;

        // Parse numeric fields
        if (updateData.price !== undefined) {
            updateData.price = parseFloat(updateData.price);
        }
        if (updateData.quantity !== undefined) {
            updateData.quantity = parseInt(updateData.quantity);
        }
        if (updateData.max_per_booking !== undefined) {
            updateData.max_per_booking = parseInt(updateData.max_per_booking);
        }
        if (updateData.min_per_booking !== undefined) {
            updateData.min_per_booking = parseInt(updateData.min_per_booking);
        }

        // Parse date fields
        if (updateData.available_from) {
            updateData.available_from = new Date(updateData.available_from);
        }
        if (updateData.available_until) {
            updateData.available_until = new Date(updateData.available_until);
        }

        // Update the ticket
        const updatedTicket = await Ticket.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).populate('event_id', 'title location event_date');

        res.status(200).json({
            success: true,
            message: 'Ticket updated successfully',
            data: { ticket: updatedTicket }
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

// Delete a ticket
export const deleteTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user._id;

        // Find the ticket and verify ownership
        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or you do not have permission to delete it'
            });
        }

        // Check if any tickets have been sold
        if (ticket.sold_count > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete ticket that has already been sold'
            });
        }

        await Ticket.findByIdAndDelete(id);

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

// Toggle ticket availability
export const toggleTicketAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user._id;

        // Find the ticket and verify ownership
        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId });
        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or you do not have permission to modify it'
            });
        }

        // Toggle the is_active status
        ticket.is_active = !ticket.is_active;
        await ticket.save();

        await ticket.populate('event_id', 'title location event_date');

        res.status(200).json({
            success: true,
            message: `Ticket ${ticket.is_active ? 'activated' : 'deactivated'} successfully`,
            data: { ticket }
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

// Get ticket statistics
export const getTicketStatistics = async (req, res) => {
    try {
        const { id } = req.params;
        const managerId = req.user._id;

        // Find the ticket and verify ownership
        const ticket = await Ticket.findOne({ _id: id, manager_id: managerId })
            .populate('event_id', 'title location event_date');

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found or you do not have permission to access it'
            });
        }

        const statistics = {
            ticket_id: ticket._id,
            ticket_name: ticket.ticket_name,
            total_quantity: ticket.quantity,
            sold_count: ticket.sold_count,
            available_quantity: ticket.available_quantity,
            revenue: ticket.sold_count * ticket.price,
            is_sold_out: ticket.is_sold_out,
            is_available: ticket.is_available,
            sales_percentage: ticket.quantity > 0 ? ((ticket.sold_count / ticket.quantity) * 100).toFixed(2) : 0
        };

        res.status(200).json({
            success: true,
            data: { 
                ticket,
                statistics 
            }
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
