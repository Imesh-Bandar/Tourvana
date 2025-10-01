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
import { verifyToken, isTourGuide } from '../../middleware/auth.js';

const router = express.Router();

// Public routes (no authentication required)
router.get('/', getAllTripPackages);
router.get('/featured', getFeaturedTripPackages);
router.get('/search', searchTripPackages);
router.get('/stats', getPackageStats);
router.get('/:id', getTripPackageById);

// Protected routes (tour guides only)
router.get('/guide/my-packages', verifyToken, isTourGuide, getPackagesByGuide);
router.post('/', verifyToken, isTourGuide, createTripPackage);
router.put('/:id', verifyToken, isTourGuide, updateTripPackage);
router.delete('/:id', verifyToken, isTourGuide, deleteTripPackage);

export default router;