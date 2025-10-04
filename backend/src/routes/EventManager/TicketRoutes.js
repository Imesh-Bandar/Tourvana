import express from 'express';
import {
    getMyTickets,
    getTicketsByEvent,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket,
    toggleTicketAvailability,
    getTicketStatistics,
    viewTicket,
} from '../../controller/EventManager/ticketController.js';
import { verifyToken, authorizeRoles } from '../../middleware/auth.js';

const router = express.Router();

// All routes require authentication and event_manager role
router.use(verifyToken);
router.use(authorizeRoles('event_manager'));

// Get all tickets for the manager (with optional event_id filter)
router.get('/', getMyTickets);

// Get tickets for a specific event
router.get('/event/:eventId', getTicketsByEvent);

// Create a new ticket
router.post('/', createTicket);
// View ticket details (comprehensive view)
router.get('/:id/view', viewTicket); // Add this route

// Get single ticket by ID
router.get('/:id', getTicketById);

// Update a ticket
router.put('/:id', updateTicket);

// Delete a ticket
router.delete('/:id', deleteTicket);

// Toggle ticket availability
router.patch('/:id/toggle-availability', toggleTicketAvailability);

// Get ticket statistics
router.get('/:id/statistics', getTicketStatistics);

export default router;