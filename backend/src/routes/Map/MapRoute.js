import express from 'express';
import {
  getNearbyProviders,
  geocodeAddress,
  reverseGeocode,
  calculateDeliveryRoute,
  getProviderDeliveryZone,
  checkDeliveryAvailability
} from '../../controller/Map/mapIntegration.controller.js';

const router = express.Router();

// Public map endpoints
router.get('/nearby-providers', getNearbyProviders);
router.get('/geocode', geocodeAddress);
router.get('/reverse-geocode', reverseGeocode);
router.get('/delivery-route', calculateDeliveryRoute);
router.get('/provider/:providerId/delivery-zone', getProviderDeliveryZone);
router.post('/check-delivery', checkDeliveryAvailability);

export default router;