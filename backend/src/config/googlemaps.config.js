import { Client } from '@googlemaps/google-maps-services-js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Google Maps client
const googleMapsClient = new Client({});

// Google Maps configuration constants
export const GOOGLE_MAPS_CONFIG = {
  // API Key (should be set in environment variables)
  API_KEY: process.env.GOOGLE_MAPS_API_KEY,
  
  // Default region and language
  DEFAULT_REGION: 'LK', // Sri Lanka
  DEFAULT_LANGUAGE: 'en',
  
  // Geocoding settings
  GEOCODING: {
    RESULT_TYPE: ['street_address', 'route', 'intersection', 'political'],
    LOCATION_TYPE: ['ROOFTOP', 'RANGE_INTERPOLATED', 'GEOMETRIC_CENTER', 'APPROXIMATE']
  },
  
  // Places API settings
  PLACES: {
    SEARCH_RADIUS: 50000, // 50km default radius
    MAX_RESULTS: 20,
    PLACE_TYPES: [
      'tourist_attraction',
      'restaurant',
      'lodging',
      'point_of_interest',
      'establishment'
    ]
  },
  
  // Distance Matrix settings
  DISTANCE_MATRIX: {
    UNITS: 'metric',
    AVOID: ['tolls'],
    MODE: 'driving',
    MAX_ELEMENTS: 25 // Google's limit per request
  },
  
  // Directions API settings
  DIRECTIONS: {
    UNITS: 'metric',
    AVOID: ['tolls'],
    MODE: 'driving',
    ALTERNATIVES: false
  }
};

// Validate API key
export const validateGoogleMapsConfig = () => {
  if (!GOOGLE_MAPS_CONFIG.API_KEY) {
    throw new Error('Google Maps API key is not configured. Please set GOOGLE_MAPS_API_KEY in environment variables.');
  }
  return true;
};

// Helper function to format coordinates
export const formatCoordinates = (latitude, longitude) => {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('Latitude and longitude must be numbers');
  }
  
  if (latitude < -90 || latitude > 90) {
    throw new Error('Latitude must be between -90 and 90');
  }
  
  if (longitude < -180 || longitude > 180) {
    throw new Error('Longitude must be between -180 and 180');
  }
  
  return {
    lat: parseFloat(latitude.toFixed(6)),
    lng: parseFloat(longitude.toFixed(6))
  };
};

// Helper function to calculate distance between two points (Haversine formula)
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
};

// Helper function to convert degrees to radians
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

// Format place details for consistent response
export const formatPlaceDetails = (place) => {
  return {
    place_id: place.place_id,
    name: place.name,
    formatted_address: place.formatted_address,
    coordinates: {
      latitude: place.geometry?.location?.lat || null,
      longitude: place.geometry?.location?.lng || null
    },
    types: place.types || [],
    rating: place.rating || null,
    price_level: place.price_level || null,
    opening_hours: place.opening_hours || null,
    photos: place.photos?.map(photo => ({
      photo_reference: photo.photo_reference,
      width: photo.width,
      height: photo.height
    })) || [],
    contact: {
      phone: place.formatted_phone_number || null,
      international_phone: place.international_phone_number || null,
      website: place.website || null
    }
  };
};

// Error handling for Google Maps API responses
export const handleGoogleMapsError = (error) => {
  const errorMap = {
    'ZERO_RESULTS': 'No results found for the given query',
    'OVER_QUERY_LIMIT': 'Google Maps API quota exceeded',
    'REQUEST_DENIED': 'Google Maps API request was denied',
    'INVALID_REQUEST': 'Invalid request to Google Maps API',
    'NOT_FOUND': 'Location not found',
    'UNKNOWN_ERROR': 'An unknown error occurred with Google Maps API'
  };
  
  const status = error.response?.data?.status || 'UNKNOWN_ERROR';
  const message = errorMap[status] || error.message || 'Google Maps API error';
  
  return {
    success: false,
    error: {
      code: 'GOOGLE_MAPS_ERROR',
      message,
      status,
      details: error.response?.data || null
    }
  };
};

// Validate coordinates for Sri Lanka bounds (with buffer)
export const isWithinSriLankaBounds = (latitude, longitude) => {
  // Sri Lanka approximate bounds with buffer
  const bounds = {
    north: 10.5,
    south: 5.5,
    east: 82.5,
    west: 79.0
  };
  
  return latitude >= bounds.south && 
         latitude <= bounds.north && 
         longitude >= bounds.west && 
         longitude <= bounds.east;
};

export { googleMapsClient };
export default googleMapsClient;