import express from 'express';
import { getProviderServices } from '../../controller/search/servicesController.js';

const router = express.Router();

// Get provider services and offers
router.get('/:providerId/services', getProviderServices);

export default router;
