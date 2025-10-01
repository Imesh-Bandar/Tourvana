/**
 * Meal Package Routes
 * Handles food provider operations on meal packages
 */

import express from "express";

import {
  getAllPackages,
  createPackage,
  updatePackage,
  deletePackage,
  getPackageById,
  getAllPackagesForTourists,
  getPackageByIdForTourists
} from "../../controller/Food/foodPackages.controller.js";

import {
  verifyToken,
  isFoodProvider
} from "../../middleware/auth.js";

const router = express.Router();

// Public routes (no authentication required)
router.get("/all", getAllPackagesForTourists); // Public access for browsing
router.get("/public/:id", getPackageByIdForTourists); // Public access for package details

// Protected routes (require authentication)
router.get("/my-packages", verifyToken, isFoodProvider, getAllPackages);
router.post("/create", verifyToken, isFoodProvider, createPackage);
router.put("/update/:id", verifyToken, isFoodProvider, updatePackage);
router.delete("/delete/:id", verifyToken, isFoodProvider, deletePackage);
router.get("/:id", verifyToken, isFoodProvider, getPackageById);

export default router;

