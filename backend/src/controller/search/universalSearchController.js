import User from '../../models/Auth/User.Model.js';

/**
 * Universal search for providers (food, event, hotel etc.)
 * Query params:
 * - q: text search query (name, business_name etc.)
 * - type: provider type (food_provider, event_manager, hotel_manager)
 * - lat, lng, radius: geolocation filter (radius in km)
 */
export const universalSearch = async (req, res) => {
  try {
    const { q, type, lat, lng, radius = 10 } = req.query;

    const matchStage = {};
    if (type) {
      matchStage.primary_role = type;
    }

    if (lat && lng) {
      matchStage.location = {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseFloat(radius) * 1000 // in meters
        }
      };
    }

    if (q) {
      matchStage.$or = [
        { name: { $regex: q, $options: 'i' } },
        { 'roles.food_provider.business_name': { $regex: q, $options: 'i' } },
        { 'roles.event_manager.organization_name': { $regex: q, $options: 'i' } },
        { 'roles.hotel_manager.hotel_name': { $regex: q, $options: 'i' } }
      ];
    }

    const providers = await User.find(matchStage).select('-password_hash');
    res.json({ success: true, results: providers });
  } catch (err) {
    console.error('universalSearch error', err);
    res.status(500).json({ success: false, message: err.message });
  }
};