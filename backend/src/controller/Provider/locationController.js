import User from '../../models/Auth/User.Model.js';
import { geocodeAddress, validateCoordinates } from '../../services/mapService.js';

/**
 * Update provider location
 */
export const updateProviderLocation = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { 
      address, 
      city, 
      state, 
      country, 
      postal_code, 
      latitude, 
      longitude 
    } = req.body;

    // Validate coordinates if provided
    if (latitude && longitude && !validateCoordinates(latitude, longitude)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates provided'
      });
    }

    let locationData = {
      address,
      city,
      state,
      country,
      postal_code
    };

    // If coordinates are provided, use them; otherwise geocode the address
    if (latitude && longitude) {
      locationData.coordinates = {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      };
    } else if (address) {
      try {
        const geocoded = await geocodeAddress(`${address}, ${city}, ${state}, ${country}`);
        locationData = {
          ...locationData,
          coordinates: {
            latitude: geocoded.latitude,
            longitude: geocoded.longitude
          }
        };
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Could not geocode the provided address',
          error: error.message
        });
      }
    }

    // Update user's location based on their role
    const updateField = `roles.${req.user.role}.location`;
    const serviceRadiusField = `roles.${req.user.role}.service_radius`;

    const updateData = {
      [updateField]: locationData
    };

    // Set default service radius if not already set
    const user = await User.findById(user_id);
    const currentServiceRadius = user.roles[req.user.role]?.service_radius;
    if (!currentServiceRadius) {
      const defaultRadius = {
        food_provider: 10,
        tour_guide: 25,
        event_manager: 50,
        hotel_manager: 5
      };
      updateData[serviceRadiusField] = defaultRadius[req.user.role] || 10;
    }

    const updatedUser = await User.findByIdAndUpdate(
      user_id,
      { $set: updateData },
      { new: true }
    ).select(`roles.${req.user.role}.location roles.${req.user.role}.service_radius`);

    res.status(200).json({
      success: true,
      message: 'Location updated successfully',
      data: {
        location: updatedUser.roles[req.user.role].location,
        service_radius: updatedUser.roles[req.user.role].service_radius
      }
    });

  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update location',
      error: error.message
    });
  }
};

/**
 * Get provider location
 */
export const getProviderLocation = async (req, res) => {
  try {
    const user_id = req.user.id;

    const user = await User.findById(user_id)
      .select(`roles.${req.user.role}.location roles.${req.user.role}.service_radius`);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        location: user.roles[req.user.role]?.location || null,
        service_radius: user.roles[req.user.role]?.service_radius || null
      }
    });

  } catch (error) {
    console.error('Get location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get location',
      error: error.message
    });
  }
};

/**
 * Update service radius
 */
export const updateServiceRadius = async (req, res) => {
  try {
    const user_id = req.user.id;
    const { service_radius } = req.body;

    if (!service_radius || service_radius < 1 || service_radius > 100) {
      return res.status(400).json({
        success: false,
        message: 'Service radius must be between 1 and 100 kilometers'
      });
    }

    const updateField = `roles.${req.user.role}.service_radius`;

    const updatedUser = await User.findByIdAndUpdate(
      user_id,
      { $set: { [updateField]: service_radius } },
      { new: true }
    ).select(`roles.${req.user.role}.service_radius`);

    res.status(200).json({
      success: true,
      message: 'Service radius updated successfully',
      data: {
        service_radius: updatedUser.roles[req.user.role].service_radius
      }
    });

  } catch (error) {
    console.error('Service radius update error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update service radius',
      error: error.message
    });
  }
};