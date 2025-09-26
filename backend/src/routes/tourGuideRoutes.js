import express from "express";
import {
  createTourGuide,
  viewBookings,
  updateAvailability,
  deactivateProfile,
} from "../controllers/tourGuideController.js";

const router = express.Router();

// Create profile/listing
router.post("/", createTourGuide);

// View bookings
router.get("/:id/bookings", viewBookings);

// Update availability
router.patch("/:id/availability", updateAvailability);

// Deactivate profile
router.patch("/:id/deactivate", deactivateProfile);

export default router;
