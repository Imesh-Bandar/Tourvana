import LocationService from '../../services/location.service.js';
import User from '../../models/Auth/User.Model.js';
import Booking from '../../models/Booking/Booking.model.js';
import FoodOrder from '../../models/Food/FoodOrder.Model.js';

class LocationController {
  /**
   * Geocode an address to get coordinates
   */
  async geocodeAddress(req, res) {
    try {
      const { address } = req.body;

      if (!address) {
        return res.status(400).json({
          success: false,
          error: 'Address is required'
        });
      }

      const result = await LocationService.geocodeAddress(address);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Geocode error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to geocode address'
      });
    }
  }

  /**
   * Reverse geocode coordinates to get address
   */
  async reverseGeocode(req, res) {
    try {
      const { latitude, longitude } = req.body;

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      const result = await LocationService.reverseGeocode(latitude, longitude);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Reverse geocode error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to reverse geocode'
      });
    }
  }

  /**
   * Search nearby places
   */
  async searchNearbyPlaces(req, res) {
    try {
      const { latitude, longitude, radius, type, keyword } = req.query;

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      const location = {
        lat: parseFloat(latitude),
        lng: parseFloat(longitude)
      };

      const places = await LocationService.searchNearbyPlaces(
        location,
        radius ? parseInt(radius) : null,
        type,
        keyword
      );

      res.status(200).json({
        success: true,
        count: places.length,
        data: places
      });
    } catch (error) {
      console.error('Search nearby places error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search nearby places'
      });
    }
  }

  /**
   * Search tourist attractions
   */
  async searchTouristAttractions(req, res) {
    try {
      const { latitude, longitude, radius } = req.query;

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      const location = {
        lat: parseFloat(latitude),
        lng: parseFloat(longitude)
      };

      const attractions = await LocationService.searchTouristAttractions(
        location,
        radius ? parseInt(radius) : null
      );

      res.status(200).json({
        success: true,
        count: attractions.length,
        data: attractions
      });
    } catch (error) {
      console.error('Search tourist attractions error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search tourist attractions'
      });
    }
  }

  /**
   * Search food places
   */
  async searchFoodPlaces(req, res) {
    try {
      const { latitude, longitude, radius, cuisine } = req.query;

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      const location = {
        lat: parseFloat(latitude),
        lng: parseFloat(longitude)
      };

      const foodPlaces = await LocationService.searchFoodPlaces(
        location,
        radius ? parseInt(radius) : null,
        cuisine
      );

      res.status(200).json({
        success: true,
        count: foodPlaces.length,
        data: foodPlaces
      });
    } catch (error) {
      console.error('Search food places error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search food places'
      });
    }
  }

  /**
   * Search accommodation
   */
  async searchAccommodation(req, res) {
    try {
      const { latitude, longitude, radius } = req.query;

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      const location = {
        lat: parseFloat(latitude),
        lng: parseFloat(longitude)
      };

      const accommodations = await LocationService.searchAccommodation(
        location,
        radius ? parseInt(radius) : null
      );

      res.status(200).json({
        success: true,
        count: accommodations.length,
        data: accommodations
      });
    } catch (error) {
      console.error('Search accommodation error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to search accommodation'
      });
    }
  }

  /**
   * Get place details
   */
  async getPlaceDetails(req, res) {
    try {
      const { place_id } = req.params;

      if (!place_id) {
        return res.status(400).json({
          success: false,
          error: 'Place ID is required'
        });
      }

      const details = await LocationService.getPlaceDetails(place_id);

      res.status(200).json({
        success: true,
        data: details
      });
    } catch (error) {
      console.error('Get place details error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get place details'
      });
    }
  }

  /**
   * Calculate distance between locations
   */
  async calculateDistance(req, res) {
    try {
      const { origins, destinations, mode } = req.body;

      if (!origins || !destinations) {
        return res.status(400).json({
          success: false,
          error: 'Origins and destinations are required'
        });
      }

      const distances = await LocationService.calculateDistance(
        origins,
        destinations,
        mode
      );

      res.status(200).json({
        success: true,
        data: distances
      });
    } catch (error) {
      console.error('Calculate distance error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to calculate distance'
      });
    }
  }

  /**
   * Get directions between locations
   */
  async getDirections(req, res) {
    try {
      const { origin, destination, mode, waypoints } = req.body;

      if (!origin || !destination) {
        return res.status(400).json({
          success: false,
          error: 'Origin and destination are required'
        });
      }

      const directions = await LocationService.getDirections(
        origin,
        destination,
        mode,
        waypoints
      );

      res.status(200).json({
        success: true,
        data: directions
      });
    } catch (error) {
      console.error('Get directions error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get directions'
      });
    }
  }

  /**
   * Get place autocomplete suggestions
   */
  async getPlaceAutocomplete(req, res) {
    try {
      const { input, session_token } = req.query;

      if (!input) {
        return res.status(400).json({
          success: false,
          error: 'Input is required'
        });
      }

      const predictions = await LocationService.getPlaceAutocomplete(
        input,
        session_token
      );

      res.status(200).json({
        success: true,
        count: predictions.length,
        data: predictions
      });
    } catch (error) {
      console.error('Place autocomplete error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get place predictions'
      });
    }
  }

  /**
   * Update user location
   */
  async updateUserLocation(req, res) {
    try {
      const userId = req.user.id;
      const { address, city, country, latitude, longitude, place_id } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Validate coordinates if provided
      if (latitude && longitude) {
        if (!LocationService.validateCoordinates(latitude, longitude)) {
          return res.status(400).json({
            success: false,
            error: 'Invalid coordinates'
          });
        }
      }

      // Update user location
      user.location = {
        address: address || user.location?.address,
        city: city || user.location?.city,
        country: country || user.location?.country || 'Sri Lanka',
        coordinates: {
          latitude: latitude || user.location?.coordinates?.latitude,
          longitude: longitude || user.location?.coordinates?.longitude
        },
        place_id: place_id || user.location?.place_id,
        timezone: user.location?.timezone || 'Asia/Colombo'
      };

      // If address is provided but no coordinates, geocode it
      if (address && (!latitude || !longitude)) {
        try {
          const geocoded = await LocationService.geocodeAddress(address);
          user.location.coordinates = {
            latitude: geocoded.latitude,
            longitude: geocoded.longitude
          };
          user.location.formatted_address = geocoded.formatted_address;
          user.location.place_id = geocoded.place_id;
        } catch (geocodeError) {
          console.error('Geocoding failed:', geocodeError);
        }
      }

      await user.save();

      res.status(200).json({
        success: true,
        message: 'Location updated successfully',
        data: user.location
      });
    } catch (error) {
      console.error('Update user location error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to update location'
      });
    }
  }

  /**
   * Get nearby users (for service providers)
   */
  async getNearbyUsers(req, res) {
    try {
      const { latitude, longitude, radius, role } = req.query;
      const maxRadius = radius ? parseInt(radius) : 50; // Default 50km

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      // Find users with location data
      const query = {
        'location.coordinates.latitude': { $exists: true },
        'location.coordinates.longitude': { $exists: true }
      };

      if (role) {
        query.primary_role = role;
      }

      const users = await User.find(query).select(
        'name email primary_role location profile_picture'
      );

      // Calculate distances and filter by radius
      const nearbyUsers = users.map(user => {
        const distance = LocationService.calculateStraightDistance(
          parseFloat(latitude),
          parseFloat(longitude),
          user.location.coordinates.latitude,
          user.location.coordinates.longitude
        );

        return {
          ...user.toObject(),
          distance: Math.round(distance * 10) / 10 // Round to 1 decimal place
        };
      }).filter(user => user.distance <= maxRadius)
        .sort((a, b) => a.distance - b.distance);

      res.status(200).json({
        success: true,
        count: nearbyUsers.length,
        data: nearbyUsers
      });
    } catch (error) {
      console.error('Get nearby users error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get nearby users'
      });
    }
  }

  /**
   * Track delivery location (for food orders)
   */
  async trackDeliveryLocation(req, res) {
    try {
      const { order_id, latitude, longitude } = req.body;

      if (!LocationService.validateCoordinates(latitude, longitude)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid coordinates'
        });
      }

      const order = await FoodOrder.findById(order_id);
      if (!order) {
        return res.status(404).json({
          success: false,
          error: 'Order not found'
        });
      }

      // Update delivery location
      if (!order.delivery_location) {
        order.delivery_location = {};
      }

      order.delivery_location.coordinates = {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      };

      // Get address from coordinates
      try {
        const address = await LocationService.reverseGeocode(latitude, longitude);
        order.delivery_location.formatted_address = address.formatted_address;
      } catch (error) {
        console.error('Reverse geocoding failed:', error);
      }

      await order.save();

      res.status(200).json({
        success: true,
        message: 'Delivery location updated',
        data: order.delivery_location
      });
    } catch (error) {
      console.error('Track delivery location error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to track delivery location'
      });
    }
  }

  /**
   * Get popular locations
   */
  async getPopularLocations(req, res) {
    try {
      // Get most booked locations from bookings
      const popularDestinations = await Booking.aggregate([
        {
          $match: {
            'destination_location.place_id': { $exists: true },
            status: { $in: ['confirmed', 'completed'] }
          }
        },
        {
          $group: {
            _id: '$destination_location.place_id',
            count: { $sum: 1 },
            location: { $first: '$destination_location' }
          }
        },
        {
          $sort: { count: -1 }
        },
        {
          $limit: 10
        }
      ]);

      res.status(200).json({
        success: true,
        data: popularDestinations.map(dest => ({
          place_id: dest._id,
          booking_count: dest.count,
          location: dest.location
        }))
      });
    } catch (error) {
      console.error('Get popular locations error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get popular locations'
      });
    }
  }

  /**
   * Validate delivery address for food orders
   */
  async validateDeliveryAddress(req, res) {
    try {
      const { provider_id, delivery_address } = req.body;

      // Get provider location
      const provider = await User.findById(provider_id);
      if (!provider || !provider.location?.coordinates) {
        return res.status(400).json({
          success: false,
          error: 'Provider location not available'
        });
      }

      // Geocode delivery address
      const deliveryLocation = await LocationService.geocodeAddress(delivery_address);

      // Calculate distance
      const distance = LocationService.calculateStraightDistance(
        provider.location.coordinates.latitude,
        provider.location.coordinates.longitude,
        deliveryLocation.latitude,
        deliveryLocation.longitude
      );

      // Check if within delivery radius (e.g., 20km)
      const maxDeliveryRadius = 20; // km
      const withinRadius = distance <= maxDeliveryRadius;

      res.status(200).json({
        success: true,
        data: {
          within_delivery_radius: withinRadius,
          distance: Math.round(distance * 10) / 10,
          max_radius: maxDeliveryRadius,
          delivery_location: deliveryLocation
        }
      });
    } catch (error) {
      console.error('Validate delivery address error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to validate delivery address'
      });
    }
  }
}

export default new LocationController();