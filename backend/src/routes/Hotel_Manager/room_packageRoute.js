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
router.get("/all", getAllPackages);
router.get("/hotel/:hotelId", getPackagesByHotel);

// Protected routes - need authentication
router.use(verifyToken);
router.use(isHotelManager);

router.post("/create", createPackage);
router.get("/my", getMyPackages); // Changed from /myall
router.get("/:id", getPackageById);
router.put("/edit/:id", updatePackage); // Changed to /edit/:id
router.delete("/delete/:id", deletePackage); // Changed to /delete/:id

export default router;