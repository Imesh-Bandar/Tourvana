import { Client } from '@googlemaps/google-maps-services-js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Google Maps client
const googleMapsClient = new Client({});

// Google Maps configuration
export const mapsConfig = {
  apiKey: process.env.GOOGLE_MAPS_API_KEY,
  defaultRegion: process.env.DEFAULT_REGION || 'LK', // Sri Lanka
  defaultLanguage: process.env.DEFAULT_LANGUAGE || 'en',
  // Default center coordinates (Colombo, Sri Lanka)
  defaultCenter: {
    lat: parseFloat(process.env.DEFAULT_LAT) || 6.9271,
    lng: parseFloat(process.env.DEFAULT_LNG) || 79.8612
  },
  // Search radius in meters
  defaultSearchRadius: parseInt(process.env.DEFAULT_SEARCH_RADIUS) || 50000, // 50km
  // Place types for tourist attractions
  touristPlaceTypes: [
    'tourist_attraction',
    'museum',
    'park',
    'art_gallery',
    'amusement_park',
    'zoo',
    'aquarium',
    'stadium',
    'landmark',
    'point_of_interest'
  ],
  // Place types for food establishments
  foodPlaceTypes: [
    'restaurant',
    'cafe',
    'bakery',
    'bar',
    'meal_delivery',
    'meal_takeaway'
  ],
  // Place types for accommodation
  accommodationTypes: [
    'lodging',
    'hotel',
    'motel',
    'resort',
    'guest_house'
  ],
  // Map styles (optional custom styling)
  mapStyles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'on' }]
    }
  ]
};

// Validate API key
if (!mapsConfig.apiKey) {
  console.warn('Warning: Google Maps API key is not configured. Location services will be limited.');
}

export default googleMapsClient;