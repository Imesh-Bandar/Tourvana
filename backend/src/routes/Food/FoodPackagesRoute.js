/**
 * Food Packages Routes
 * Handles food provider operations on food packages
 */

import express from "express";
import { verifyToken, isTourist } from "../../middleware/auth.js";
import {
  getAllPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackageAvailability,
  getPublicPackages,
  getPackagesByProvider,
  createPackageBooking,
  getTouristFoodBookings
} from "../../controller/Food/foodPackages.controller.js";


const router = express.Router();

// Public routes
router.get("/all", getPublicPackages);
router.get("/provider/:providerId", getPackagesByProvider);
// Create package booking (tourists only)
router.post('/package', verifyToken, isTourist, createPackageBooking);
// Get tourist food bookings (tourists only)
router.get('/tourist', verifyToken, isTourist, getTouristFoodBookings);

// Protected routes (require authentication)
router.get("/", verifyToken, getAllPackages);
router.get("/:id", verifyToken, getPackageById);
router.post("/create", verifyToken, createPackage);
router.put("/:id", verifyToken, updatePackage);
router.delete("/:id", verifyToken, deletePackage);
router.patch("/:id/toggle-availability", verifyToken, togglePackageAvailability);



export default router;

