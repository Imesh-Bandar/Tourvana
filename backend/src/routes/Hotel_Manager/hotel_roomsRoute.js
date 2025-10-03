 import express from "express";
import { 
  createPackage, 
  getAllPackages, 
  getPackageById, 
  updatePackage, 
  deletePackage 
} from "../../controller/Hotel_Manager/rooms/room_packageController.js";
import { verifyToken, isHotelManager } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// CRUD routes
router.post("/",verifyToken , isHotelManager , createPackage);            // Create package
router.get("/",verifyToken , isHotelManager , getAllPackages);           // Get all packages
router.get("/:id",verifyToken , isHotelManager , getPackageById);        // Get package by ID
router.put("/:id",verifyToken , isHotelManager , updatePackage);         // Update package
router.delete("/:id", verifyToken , isHotelManager , deletePackage);      // Delete package

export default router;