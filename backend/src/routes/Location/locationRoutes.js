import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  updateUserLocation,
  getNearbyUsers,
  searchPlaces,
  getPlaceDetails,
  getDirections,
  getUserLocation
} from '../../controller/Location/location.controller.js';

const router = express.Router();

// All location routes require authentication
router.use(verifyToken);

// Update user location
router.put('/update', updateUserLocation);

// Get user's current location
router.get('/current', getUserLocation);

// Get nearby users
router.get('/nearby-users', getNearbyUsers);

// Search places
router.get('/search-places', searchPlaces);

// Get place details
router.get('/place-details/:place_id', getPlaceDetails);

// Get directions
router.get('/directions', getDirections);

export default router;