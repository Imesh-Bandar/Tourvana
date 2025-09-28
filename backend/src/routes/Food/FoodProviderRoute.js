import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createProviderProfile,
  updateProviderProfile,
  getProviderProfile,
  getProviderById,
  updateOperatingHours,
  updateDeliverySettings,
  toggleProviderStatus
} from '../../controller/Food/foodProvider.controller.js';

const router = express.Router();

// Public routes
router.get('/public/:providerId', getProviderById);

// Protected routes
router.use(verifyToken);

// Provider profile management
router.post('/profile', createProviderProfile);
router.get('/profile', getProviderProfile);
router.put('/profile', updateProviderProfile);
router.patch('/operating-hours', updateOperatingHours);
router.patch('/delivery-settings', updateDeliverySettings);
router.patch('/toggle-status', toggleProviderStatus);

export default router;