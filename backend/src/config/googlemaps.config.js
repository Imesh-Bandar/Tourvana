import { Client } from '@googlemaps/google-maps-services-js';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Google Maps client
const googleMapsClient = new Client({});

// Google Maps configuration
export const googleMapsConfig = {
  client: googleMapsClient,
  apiKey: process.env.GOOGLE_MAPS_API_KEY,
  defaultLocation: {
    lat: parseFloat(process.env.DEFAULT_LATITUDE) || 6.9271,
    lng: parseFloat(process.env.DEFAULT_LONGITUDE) || 79.8612
  },
  defaultRadius: parseInt(process.env.DEFAULT_SEARCH_RADIUS) || 10000, // 10km in meters
};

export default googleMapsConfig;