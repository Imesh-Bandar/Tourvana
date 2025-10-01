import express from "express";
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventsByStatus,
  getEventsByManager,
  getEventStatistics
} from "../../controller/EventManager/Events/Event.Controller.js";
import { protect } from "../../middleware/Auth/Verfiytoken.js";
import { authorizeRoles } from "../../middleware/auth.js";

const router = express.Router();

// Test route (optional)
router.get('/test', (req, res) => res.send('Event Manager works!'));

// Public routes
router.get("/", getEvents);                      // Get all Events (public with filters)
router.get("/status/:type", getEventsByStatus);  // Get Events by status (public)
router.get("/:id", getEventById);                // Get Event by ID (public)

// Protected routes (Event Manager only)
router.get("/my/events", protect, authorizeRoles('event_manager'), getEventsByManager); // Get manager's events
router.post("/", protect, authorizeRoles('event_manager'), createEvent);                // Create Event
router.put("/:id", protect, authorizeRoles('event_manager'), updateEvent);              // Update Event
router.delete("/:id", protect, authorizeRoles('event_manager'), deleteEvent);           // Delete Event
router.get("/:event_id/statistics", protect, authorizeRoles('event_manager'), getEventStatistics); // Get Event Statistics

export default router;
