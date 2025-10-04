 import express from "express";

 import{
  createRooms,
  getAllRooms,
  getMyRooms,
  updateRooms,
  deleteRooms
 } from "../../controller/Hotel_Manager/rooms/hotel_roomsController.js";

import { verifyToken, isHotelManager } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// CRUD routes
router.post("/",verifyToken , isHotelManager ,createRooms );            // Create package
router.get("/",verifyToken , isHotelManager , getAllRooms);           // Get all packages
router.get("/:id",verifyToken , isHotelManager , getMyRooms);        // Get package by ID
router.put("/:id",verifyToken , isHotelManager , updateRooms);         // Update package
router.delete("/:id", verifyToken , isHotelManager ,deleteRooms );      // Delete package

export default router;