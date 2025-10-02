import express from 'express';
import { verifyToken, authorizeRoles } from '../../middleware/auth.js';
import {
  createPackage,
  getAllPackages,
  getPackageById,
  updatePackage,
  deletePackage,
  getGuidePackages,
  getPublicPackages
} from '../../controller/TourGuide/tripPackageController.js';

const router = express.Router();

// Public routes
router.get('/public', getPublicPackages);
router.get('/public/:id', getPackageById);

// Protected routes
router.use(verifyToken);

// Routes for tour guides
router.get('/guide/my-packages', authorizeRoles('tour_guide'), getGuidePackages);
router.post('/', authorizeRoles('tour_guide'), createPackage);
router.put('/:id', authorizeRoles('tour_guide'), updatePackage);
router.delete('/:id', authorizeRoles('tour_guide'), deletePackage);

// Admin routes
router.get('/admin/all', authorizeRoles('admin'), getAllPackages);

export default router;