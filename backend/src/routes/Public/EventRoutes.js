import express from "express";
import { getPublicEvents, getPublicEventById } from "../../controller/EventManager/eventController.js";

const router = express.Router();

// Public routes that don't require authentication
router.get("/", getPublicEvents);
router.get("/:id", getPublicEventById);

export default router;
