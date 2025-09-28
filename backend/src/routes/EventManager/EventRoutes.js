import express from "express";
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventsByStatus,
} from "../../controller/EventManager/Events/Event.Controller.js";

const router = express.Router();

// Test route (optional)
router.get('/test', (req, res) => res.send('Event Manager works!'));

// CRUD routes
router.post("/", createEvent);          // Create Event
router.get("/", getEvents); 
router.get("/status/:type", getEventsByStatus); // Get Events by status            // Get all Events
router.get("/:id", getEventById);       // Get Event by ID
router.put("/:id", updateEvent);        // Update Event
router.delete("/:id", deleteEvent);     // Delete Event


export default router;
