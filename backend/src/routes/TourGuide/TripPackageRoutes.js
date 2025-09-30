import express from 'express';
import {
  getAllTripPackages,
  getTripPackageById,
  getFeaturedTripPackages,
  getPackagesByGuide,
  createTripPackage,
  updateTripPackage,
  deleteTripPackage,
  searchTripPackages,
  getPackageStats
} from '../../controller/TourGuide/TripPackageController.js';
import { verifyToken, isTourGuideApproved as isTourGuide } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

/**
 * Public Routes (No authentication required)
 */

// GET /api/v1/trip-packages - Get all trip packages with filters
router.get('/', getAllTripPackages);

// GET /api/v1/trip-packages/search - Advanced search for trip packages
router.get('/search', searchTripPackages);

// GET /api/v1/trip-packages/featured - Get featured trip packages
router.get('/featured', getFeaturedTripPackages);

// GET /api/v1/trip-packages/stats - Get package statistics
router.get('/stats', getPackageStats);

// GET /api/v1/trip-packages/:id - Get trip package by ID
router.get('/:id', getTripPackageById);

/**
 * Protected Routes (Authentication required)
 */

// GET /api/v1/trip-packages/guide/my-packages - Get packages by current guide
router.get('/guide/my-packages', verifyToken, isTourGuide, getPackagesByGuide);

// POST /api/v1/trip-packages - Create new trip package (tour guide only)
router.post('/', verifyToken, isTourGuide, createTripPackage);

// PUT /api/v1/trip-packages/:id - Update trip package (tour guide only)
router.put('/:id', verifyToken, isTourGuide, updateTripPackage);

// DELETE /api/v1/trip-packages/:id - Delete trip package (tour guide only)
router.delete('/:id', verifyToken, isTourGuide, deleteTripPackage);

export default router;