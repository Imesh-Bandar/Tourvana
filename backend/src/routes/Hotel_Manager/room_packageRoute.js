import express from "express";
import { 
  createPackage, 
  getAllPackages, 
  getPackageById, 
  updatePackage, 
  deletePackage 
} from "../../controller/Hotel_Manager/rooms/room_packageController.js";

const router = express.Router();

// CRUD routes
router.post("/", createPackage);            // Create package
router.get("/", getAllPackages);           // Get all packages
router.get("/:id", getPackageById);        // Get package by ID
router.put("/:id", updatePackage);         // Update package
router.delete("/:id", deletePackage);      // Delete package

export default router;
