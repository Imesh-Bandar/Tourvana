import googleMapsClient, { mapsConfig } from '../config/googleMaps.config.js';

class LocationService {
  /**
   * Geocode an address to get coordinates
   */
  async geocodeAddress(address) {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const response = await googleMapsClient.geocode({
        params: {
          address: address,
          key: mapsConfig.apiKey,
          region: mapsConfig.defaultRegion
        }
      });

      if (response.data.results && response.data.results.length > 0) {
        const result = response.data.results[0];
        return {
          formatted_address: result.formatted_address,
          latitude: result.geometry.location.lat,
          longitude: result.geometry.location.lng,
          place_id: result.place_id,
          location_type: result.geometry.location_type,
          viewport: result.geometry.viewport,
          components: result.address_components
        };
      }

      throw new Error('No results found for the given address');
    } catch (error) {
      console.error('Geocoding error:', error);
      throw new Error(`Failed to geocode address: ${error.message}`);
    }
  }

  /**
   * Reverse geocode coordinates to get address
   */
  async reverseGeocode(latitude, longitude) {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const response = await googleMapsClient.reverseGeocode({
        params: {
          latlng: `${latitude},${longitude}`,
          key: mapsConfig.apiKey,
          language: mapsConfig.defaultLanguage
        }
      });

      if (response.data.results && response.data.results.length > 0) {
        const result = response.data.results[0];
        return {
          formatted_address: result.formatted_address,
          place_id: result.place_id,
          components: result.address_components,
          plus_code: result.plus_code
        };
      }

      throw new Error('No address found for the given coordinates');
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      throw new Error(`Failed to reverse geocode: ${error.message}`);
    }
  }

  /**
   * Search for nearby places
   */
  async searchNearbyPlaces(location, radius = null, type = null, keyword = null) {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const params = {
        location: `${location.lat},${location.lng}`,
        radius: radius || mapsConfig.defaultSearchRadius,
        key: mapsConfig.apiKey,
        language: mapsConfig.defaultLanguage
      };

      if (type) {
        params.type = type;
      }

      if (keyword) {
        params.keyword = keyword;
      }

      const response = await googleMapsClient.placesNearby({
        params: params
      });

      if (response.data.results) {
        return response.data.results.map(place => ({
          place_id: place.place_id,
          name: place.name,
          vicinity: place.vicinity,
          location: {
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng
          },
          rating: place.rating,
          user_ratings_total: place.user_ratings_total,
          types: place.types,
          price_level: place.price_level,
          opening_hours: place.opening_hours,
          photos: place.photos,
          icon: place.icon,
          business_status: place.business_status
        }));
      }

      return [];
    } catch (error) {
      console.error('Place search error:', error);
      throw new Error(`Failed to search nearby places: ${error.message}`);
    }
  }

  /**
   * Get place details
   */
  async getPlaceDetails(placeId) {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const response = await googleMapsClient.placeDetails({
        params: {
          place_id: placeId,
          key: mapsConfig.apiKey,
          language: mapsConfig.defaultLanguage,
          fields: [
            'name',
            'formatted_address',
            'geometry',
            'formatted_phone_number',
            'international_phone_number',
            'website',
            'opening_hours',
            'rating',
            'reviews',
            'photos',
            'types',
            'price_level',
            'url'
          ]
        }
      });

      if (response.data.result) {
        return response.data.result;
      }

      throw new Error('Place not found');
    } catch (error) {
      console.error('Place details error:', error);
      throw new Error(`Failed to get place details: ${error.message}`);
    }
  }

  /**
   * Calculate distance between two points
   */
  async calculateDistance(origins, destinations, mode = 'driving') {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const response = await googleMapsClient.distancematrix({
        params: {
          origins: origins,
          destinations: destinations,
          mode: mode, // driving, walking, bicycling, transit
          key: mapsConfig.apiKey,
          units: 'metric', // or 'imperial'
          language: mapsConfig.defaultLanguage
        }
      });

      if (response.data.rows && response.data.rows.length > 0) {
        return response.data.rows.map((row, index) => ({
          origin: response.data.origin_addresses[index],
          elements: row.elements.map((element, destIndex) => ({
            destination: response.data.destination_addresses[destIndex],
            distance: element.distance,
            duration: element.duration,
            status: element.status
          }))
        }));
      }

      return [];
    } catch (error) {
      console.error('Distance calculation error:', error);
      throw new Error(`Failed to calculate distance: ${error.message}`);
    }
  }

  /**
   * Get directions between points
   */
  async getDirections(origin, destination, mode = 'driving', waypoints = null) {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const params = {
        origin: origin,
        destination: destination,
        mode: mode,
        key: mapsConfig.apiKey,
        language: mapsConfig.defaultLanguage,
        alternatives: true,
        units: 'metric'
      };

      if (waypoints && waypoints.length > 0) {
        params.waypoints = waypoints.join('|');
      }

      const response = await googleMapsClient.directions({
        params: params
      });

      if (response.data.routes && response.data.routes.length > 0) {
        return response.data.routes.map(route => ({
          summary: route.summary,
          legs: route.legs.map(leg => ({
            distance: leg.distance,
            duration: leg.duration,
            start_address: leg.start_address,
            end_address: leg.end_address,
            start_location: leg.start_location,
            end_location: leg.end_location,
            steps: leg.steps.map(step => ({
              distance: step.distance,
              duration: step.duration,
              instruction: step.html_instructions,
              travel_mode: step.travel_mode,
              start_location: step.start_location,
              end_location: step.end_location
            }))
          })),
          overview_polyline: route.overview_polyline,
          bounds: route.bounds,
          warnings: route.warnings,
          waypoint_order: route.waypoint_order
        }));
      }

      return [];
    } catch (error) {
      console.error('Directions error:', error);
      throw new Error(`Failed to get directions: ${error.message}`);
    }
  }

  /**
   * Search for tourist attractions
   */
  async searchTouristAttractions(location, radius = null) {
    try {
      const attractions = [];

      for (const placeType of mapsConfig.touristPlaceTypes) {
        const places = await this.searchNearbyPlaces(location, radius, placeType);
        attractions.push(...places);
      }

      // Remove duplicates based on place_id
      const uniqueAttractions = attractions.filter((place, index, self) =>
        index === self.findIndex((p) => p.place_id === place.place_id)
      );

      // Sort by rating
      uniqueAttractions.sort((a, b) => (b.rating || 0) - (a.rating || 0));

      return uniqueAttractions;
    } catch (error) {
      console.error('Tourist attractions search error:', error);
      throw new Error(`Failed to search tourist attractions: ${error.message}`);
    }
  }

  /**
   * Search for restaurants and food places
   */
  async searchFoodPlaces(location, radius = null, cuisine = null) {
    try {
      const foodPlaces = [];

      for (const placeType of mapsConfig.foodPlaceTypes) {
        const places = await this.searchNearbyPlaces(location, radius, placeType, cuisine);
        foodPlaces.push(...places);
      }

      // Remove duplicates based on place_id
      const uniquePlaces = foodPlaces.filter((place, index, self) =>
        index === self.findIndex((p) => p.place_id === place.place_id)
      );

      // Sort by rating
      uniquePlaces.sort((a, b) => (b.rating || 0) - (a.rating || 0));

      return uniquePlaces;
    } catch (error) {
      console.error('Food places search error:', error);
      throw new Error(`Failed to search food places: ${error.message}`);
    }
  }

  /**
   * Search for hotels and accommodation
   */
  async searchAccommodation(location, radius = null) {
    try {
      const accommodations = [];

      for (const placeType of mapsConfig.accommodationTypes) {
        const places = await this.searchNearbyPlaces(location, radius, placeType);
        accommodations.push(...places);
      }

      // Remove duplicates based on place_id
      const uniqueAccommodations = accommodations.filter((place, index, self) =>
        index === self.findIndex((p) => p.place_id === place.place_id)
      );

      // Sort by rating
      uniqueAccommodations.sort((a, b) => (b.rating || 0) - (a.rating || 0));

      return uniqueAccommodations;
    } catch (error) {
      console.error('Accommodation search error:', error);
      throw new Error(`Failed to search accommodation: ${error.message}`);
    }
  }

  /**
   * Autocomplete place predictions
   */
  async getPlaceAutocomplete(input, sessionToken = null) {
    try {
      if (!mapsConfig.apiKey) {
        throw new Error('Google Maps API key is not configured');
      }

      const params = {
        input: input,
        key: mapsConfig.apiKey,
        language: mapsConfig.defaultLanguage,
        components: `country:${mapsConfig.defaultRegion}`
      };

      if (sessionToken) {
        params.sessiontoken = sessionToken;
      }

      const response = await googleMapsClient.placeAutocomplete({
        params: params
      });

      if (response.data.predictions) {
        return response.data.predictions.map(prediction => ({
          place_id: prediction.place_id,
          description: prediction.description,
          main_text: prediction.structured_formatting.main_text,
          secondary_text: prediction.structured_formatting.secondary_text,
          types: prediction.types
        }));
      }

      return [];
    } catch (error) {
      console.error('Place autocomplete error:', error);
      throw new Error(`Failed to get place predictions: ${error.message}`);
    }
  }

  /**
   * Validate coordinates
   */
  validateCoordinates(latitude, longitude) {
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
  }

  /**
   * Calculate straight-line distance between two coordinates (Haversine formula)
   */
  calculateStraightDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance; // Distance in kilometers
  }

  /**
   * Convert degrees to radians
   */
  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }
}

export default new LocationService();