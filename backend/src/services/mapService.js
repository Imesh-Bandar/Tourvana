import NodeGeocoder from 'node-geocoder';

// Initialize geocoder
const geocoder = NodeGeocoder({
  provider: 'openstreetmap', // You can change this to other providers like 'google', 'mapbox', etc.
  httpAdapter: 'https',
  formatter: null
});

/**
 * Geocode an address to get coordinates
 */
export const geocodeAddress = async (address) => {
  try {
    const results = await geocoder.geocode(address);
    
    if (results && results.length > 0) {
      const result = results[0];
      return {
        latitude: result.latitude,
        longitude: result.longitude,
        formatted_address: result.formattedAddress,
        city: result.city,
        state: result.administrativeLevels?.level1short || result.administrativeLevels?.level1long,
        country: result.country,
        postal_code: result.zipcode
      };
    }
    
    throw new Error('Address not found');
  } catch (error) {
    console.error('Geocoding error:', error);
    throw new Error(`Failed to geocode address: ${error.message}`);
  }
};

/**
 * Reverse geocode coordinates to get address
 */
export const reverseGeocode = async (latitude, longitude) => {
  try {
    const results = await geocoder.reverse({ lat: latitude, lon: longitude });
    
    if (results && results.length > 0) {
      const result = results[0];
      return {
        latitude: result.latitude,
        longitude: result.longitude,
        formatted_address: result.formattedAddress,
        city: result.city,
        state: result.administrativeLevels?.level1short || result.administrativeLevels?.level1long,
        country: result.country,
        postal_code: result.zipcode
      };
    }
    
    throw new Error('Location not found');
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw new Error(`Failed to reverse geocode: ${error.message}`);
  }
};

/**
 * Calculate distance between two coordinates
 */
export const calculateDistance = (coord1, coord2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (coord2.latitude - coord1.latitude) * Math.PI / 180;
  const dLon = (coord2.longitude - coord1.longitude) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.latitude * Math.PI / 180) * Math.cos(coord2.latitude * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c; // Distance in kilometers
  return distance;
};

/**
 * Get nearby locations within a radius
 */
export const getNearbyLocations = (userLocation, locations, radiusInKm) => {
  return locations.filter(location => {
    if (!location.coordinates || !location.coordinates.latitude || !location.coordinates.longitude) {
      return false;
    }
    
    const distance = calculateDistance(userLocation, location.coordinates);
    return distance <= radiusInKm;
  }).map(location => {
    const distance = calculateDistance(userLocation, location.coordinates);
    return {
      ...location,
      distance: Math.round(distance * 100) / 100
    };
  }).sort((a, b) => a.distance - b.distance);
};

/**
 * Validate coordinates
 */
export const validateCoordinates = (latitude, longitude) => {
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);
  
  if (isNaN(lat) || isNaN(lng)) {
    return false;
  }
  
  if (lat < -90 || lat > 90) {
    return false;
  }
  
  if (lng < -180 || lng > 180) {
    return false;
  }
  
  return true;
};

/**
 * Get map bounds for a center point and radius
 */
export const getMapBounds = (centerLat, centerLng, radiusInKm) => {
  const latDelta = radiusInKm / 111; // Approximate degrees per km for latitude
  const lngDelta = radiusInKm / (111 * Math.cos(centerLat * Math.PI / 180)); // Approximate degrees per km for longitude
  
  return {
    north: centerLat + latDelta,
    south: centerLat - latDelta,
    east: centerLng + lngDelta,
    west: centerLng - lngDelta
  };
};