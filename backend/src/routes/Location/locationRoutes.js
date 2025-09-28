import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  geocodeAddress,
  reverseGeocode,
  searchPlaces,
  getPlaceDetails,
  calculateDistanceMatrix,
  getDirections,
  updateUserLocation,
  getNearbyServiceProviders
} from '../../controller/Location/locationController.js';

const router = express.Router();

// Public routes (some location services can be public)

/**
 * @route POST /api/v1/location/geocode
 * @desc Convert address to coordinates
 * @access Public
 * @body {
 *   address: string,
 *   region?: string
 * }
 */
router.post('/geocode', geocodeAddress);

/**
 * @route POST /api/v1/location/reverse-geocode
 * @desc Convert coordinates to address
 * @access Public
 * @body {
 *   latitude: number,
 *   longitude: number,
 *   result_type?: string[]
 * }
 */
router.post('/reverse-geocode', reverseGeocode);

/**
 * @route POST /api/v1/location/search-places
 * @desc Search for places using Google Places API
 * @access Public
 * @body {
 *   query?: string,
 *   location?: string | {latitude: number, longitude: number},
 *   radius?: number,
 *   type?: string,
 *   min_price?: number,
 *   max_price?: number,
 *   open_now?: boolean
 * }
 */
router.post('/search-places', searchPlaces);

/**
 * @route GET /api/v1/location/place-details/:place_id
 * @desc Get detailed information about a specific place
 * @access Public
 * @params place_id: string
 * @query fields?: string (comma-separated list of fields)
 */
router.get('/place-details/:place_id', getPlaceDetails);

/**
 * @route POST /api/v1/location/distance-matrix
 * @desc Calculate distances and travel times between multiple origins and destinations
 * @access Public
 * @body {
 *   origins: string[],
 *   destinations: string[],
 *   mode?: string,
 *   units?: string,
 *   avoid?: string[]
 * }
 */
router.post('/distance-matrix', calculateDistanceMatrix);

/**
 * @route POST /api/v1/location/directions
 * @desc Get directions between two points
 * @access Public
 * @body {
 *   origin: string,
 *   destination: string,
 *   mode?: string,
 *   waypoints?: string[],
 *   avoid?: string[],
 *   units?: string,
 *   alternatives?: boolean
 * }
 */
router.post('/directions', getDirections);

/**
 * @route GET /api/v1/location/nearby-providers
 * @desc Find nearby service providers
 * @access Public
 * @query {
 *   latitude: number,
 *   longitude: number,
 *   radius?: number,
 *   service_type?: string,
 *   limit?: number
 * }
 */
router.get('/nearby-providers', getNearbyServiceProviders);

// Protected routes (require authentication)
router.use(verifyToken);

/**
 * @route PUT /api/v1/location/user-location
 * @desc Update user's location information
 * @access Private
 * @body {
 *   formatted_address?: string,
 *   street_address?: string,
 *   city?: string,
 *   state?: string,
 *   postal_code?: string,
 *   country?: string,
 *   latitude: number,
 *   longitude: number,
 *   google_place_id?: string
 * }
 */
router.put('/user-location', updateUserLocation);

export default router;