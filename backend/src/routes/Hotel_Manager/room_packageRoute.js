import express from "express";
import { verifyToken } from "../../middleware/auth.js";
import {
  getAllPackages,
  createPackage,
  getPackageById,
  updatePackage,
  deletePackage,
  getPackagesByHotel
} from "../../controller/Hotel_Manager/packageController.js";

const router = express.Router();

// Public routes
router.get("/all", getAllPackages);
router.get("/:id", getPackageById);
router.get("/hotel/:hotelId", getPackagesByHotel);

// Protected routes
router.post("/create", verifyToken, createPackage);
router.put("/:id", verifyToken, updatePackage);
router.delete("/:id", verifyToken, deletePackage);

export default router;
