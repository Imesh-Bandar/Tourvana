import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
  createTripPackage,
  getTripPackages,
  getTripPackageById,
  updateTripPackage,
  deleteTripPackage,
  getMyTripPackages
} from '../../controller/TourGuide/TripPackageController.js';

const router = express.Router();

// Public routes
router.get('/', getTripPackages);
router.get('/:packageId', getTripPackageById);

// Protected routes (require authentication)
router.use(verifyToken);
router.get('/guide/my-packages', getMyTripPackages);
router.get('/trip/:tripId', getTripPackageById);
router.post('/', createTripPackage);
router.put('/:packageId', updateTripPackage);
router.delete('/:packageId', deleteTripPackage);

export default router;