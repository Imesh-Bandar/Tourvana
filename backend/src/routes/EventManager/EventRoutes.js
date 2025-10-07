import express from 'express';
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getPublicEvents,
  getManagerEvents,
  getEventStatistics
} from '../../controller/EventManager/eventController.js';
import { verifyToken, authorizeRoles } from '../../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/public', getPublicEvents);
router.get('/public/:id', getEventById);

// Special handling for the /events route
router.get('/events', verifyToken, authorizeRoles('event_manager'), getAllEvents);
router.get('/allevent',getAllEvents);
router.get('/my/events', verifyToken, authorizeRoles('event_manager'), getManagerEvents);
router.get('/event/:id',verifyToken, authorizeRoles('event_manager'), getEventById);
// Event Manager routes - protected
router.use(verifyToken);
router.use(authorizeRoles('event_manager'));

router.post('/', createEvent);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);
router.get('/:id/statistics', getEventStatistics);

// This must be last to avoid conflicting with other routes
router.get('/:id', getEventById);

export default router;
