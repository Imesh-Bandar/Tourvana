/**
 * Review Management Routes
 * Handles tourist operations on reviews
 */

import express from "express";
import {
  getAllReviewsForService,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
} from "../../controller/Food/foodReview.controller.js";

import { verifyToken } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Get all reviews for a specific service
router.get("/service/:service_id", getAllReviewsForService);

// Get a single review by ID
router.get("/:id", getReviewById);

// Create a new review (only logged-in tourists)
router.post("/create", verifyToken, createReview);

// Update a review by ID (only owner can update)
router.put("/update/:id", verifyToken, updateReview);

// Delete a review by ID (only owner can delete)
router.delete("/delete/:id", verifyToken, deleteReview);


export default router;

