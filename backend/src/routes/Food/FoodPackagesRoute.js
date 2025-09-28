/**
 * Meal Package Routes
 * Handles food provider operations on meal packages
 */

import express from "express";

import {
  getAllMealPackages,
  getMealPackageById,
  createMealPackage,
  updateMealPackage,
  deleteMealPackage
} from "../../controller/Food/foodPackages.controller.js";

import {
  verifyToken,
  isFoodProviderApproved
} from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Get all meal packages for the logged-in provider
router.get("/all", verifyToken, isFoodProviderApproved, getAllMealPackages);

// Get a single meal package by ID
router.get("/:id", verifyToken, isFoodProviderApproved, getMealPackageById);

// Create a new meal package
router.post("/create", verifyToken, isFoodProviderApproved, createMealPackage);

// Update a meal package by ID
router.put("/update/:id", verifyToken, isFoodProviderApproved, updateMealPackage);

// Delete a meal package by ID
router.delete("/delete/:id", verifyToken, isFoodProviderApproved, deleteMealPackage);

export default router;
