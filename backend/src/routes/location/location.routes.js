import express from 'express';
import LocationController from '../../controller/location/location.controller.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// Geocoding endpoints
router.post('/geocode', LocationController.geocodeAddress);
router.post('/reverse-geocode', LocationController.reverseGeocode);

// Place search endpoints (public)
router.get('/search/nearby', LocationController.searchNearbyPlaces);
router.get('/search/tourist-attractions', LocationController.searchTouristAttractions);
router.get('/search/food-places', LocationController.searchFoodPlaces);
router.get('/search/accommodation', LocationController.searchAccommodation);

// Place details
router.get('/place/:place_id', LocationController.getPlaceDetails);

// Distance and directions
router.post('/distance', LocationController.calculateDistance);
router.post('/directions', LocationController.getDirections);

// Autocomplete
router.get('/autocomplete', LocationController.getPlaceAutocomplete);

// User location (authenticated)
router.put('/user/update', verifyToken, LocationController.updateUserLocation);
router.get('/users/nearby', verifyToken, LocationController.getNearbyUsers);

// Delivery tracking (authenticated)
router.post('/delivery/track', verifyToken, LocationController.trackDeliveryLocation);
router.post('/delivery/validate', verifyToken, LocationController.validateDeliveryAddress);

// Popular locations
router.get('/popular', LocationController.getPopularLocations);

export default router;