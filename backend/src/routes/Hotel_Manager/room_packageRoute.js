import express from "express";
import { verifyToken, isHotelManager } from "../../middleware/auth.js";
import {
  getAllPackages,
  getMyPackages,
  createPackage,
  getPackageById,
  updatePackage,
  deletePackage,
  getPackagesByHotel
} from "../../controller/Hotel_Manager/packageController.js";

const router = express.Router();

// Public routes that don't need authentication
router.get("/all", getAllPackages); // Public endpoint to get all packages
router.get("/hotel/:hotelId", getPackagesByHotel); // Get packages by hotel ID

// Protected routes
router.use(verifyToken);
router.use(isHotelManager);

router.post("/", createPackage); // Create package
router.get("/my", getMyPackages); // Get logged-in manager's packages
router.get("/:id", getPackageById); // Get package by ID
router.put("/:id", updatePackage); // Update package
router.delete("/:id", deletePackage); // Delete package

export default router;
