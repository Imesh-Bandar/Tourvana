import FoodProvider from "../../models/Food/FoodProvider.Model.js";
import User from "../../models/Auth/User.Model.js";

/**
 * Create food provider profile
 */
export const createProviderProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Check if user is a food provider
    const user = await User.findById(userId);
    if (user.primary_role !== 'food_provider') {
      return res.status(403).json({
        success: false,
        message: "Only food providers can create provider profiles"
      });
    }

    // Check if profile already exists
    const existingProfile = await FoodProvider.findOne({ user_id: userId });
    if (existingProfile) {
      return res.status(400).json({
        success: false,
        message: "Provider profile already exists"
      });
    }

    const {
      business_name,
      description,
      cuisine_types,
      location,
      delivery_radius,
      operating_hours,
      phone_number,
      email,
      features,
      minimum_order,
      delivery_fee,
      preparation_time
    } = req.body;

    // Create new provider profile
    const providerProfile = new FoodProvider({
      user_id: userId,
      business_name,
      description,
      cuisine_types,
      location,
      delivery_radius: delivery_radius || 10,
      operating_hours,
      phone_number,
      email,
      features: features || [],
      minimum_order: minimum_order || 0,
      delivery_fee: delivery_fee || 0,
      preparation_time: preparation_time || 30,
      search_tags: [...cuisine_types, ...features].map(tag => tag.toLowerCase())
    });

    await providerProfile.save();

    return res.status(201).json({
      success: true,
      message: "Provider profile created successfully",
      data: providerProfile
    });
  } catch (error) {
    console.error("Create provider profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create provider profile",
      error: error.message
    });
  }
};

/**
 * Update food provider profile
 */
export const updateProviderProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const provider = await FoodProvider.findOne({ user_id: userId });
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    const allowedUpdates = [
      'business_name',
      'description',
      'cuisine_types',
      'location',
      'delivery_radius',
      'operating_hours',
      'phone_number',
      'email',
      'images',
      'features',
      'minimum_order',
      'delivery_fee',
      'preparation_time',
      'search_tags'
    ];

    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    // Update search tags if cuisine types or features changed
    if (updates.cuisine_types || updates.features) {
      const cuisines = updates.cuisine_types || provider.cuisine_types;
      const features = updates.features || provider.features;
      updates.search_tags = [...cuisines, ...features].map(tag => tag.toLowerCase());
    }

    const updatedProvider = await FoodProvider.findByIdAndUpdate(
      provider._id,
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Provider profile updated successfully",
      data: updatedProvider
    });
  } catch (error) {
    console.error("Update provider profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update provider profile",
      error: error.message
    });
  }
};

/**
 * Get current provider's profile
 */
export const getProviderProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const provider = await FoodProvider.findOne({ user_id: userId })
      .populate('popular_items', 'name price category image_url');

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: provider
    });
  } catch (error) {
    console.error("Get provider profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get provider profile",
      error: error.message
    });
  }
};

/**
 * Get provider by ID (public)
 */
export const getProviderById = async (req, res) => {
  try {
    const { providerId } = req.params;
    
    const provider = await FoodProvider.findById(providerId)
      .populate('popular_items', 'name price category image_url description')
      .select('-stripe_account_id -stripe_onboarding_complete'); // Exclude sensitive fields

    if (!provider || !provider.is_active) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: provider
    });
  } catch (error) {
    console.error("Get provider by ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get provider",
      error: error.message
    });
  }
};

/**
 * Update operating hours
 */
export const updateOperatingHours = async (req, res) => {
  try {
    const userId = req.user._id;
    const { operating_hours } = req.body;

    if (!operating_hours || !Array.isArray(operating_hours)) {
      return res.status(400).json({
        success: false,
        message: "Invalid operating hours format"
      });
    }

    const provider = await FoodProvider.findOneAndUpdate(
      { user_id: userId },
      { operating_hours },
      { new: true, runValidators: true }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Operating hours updated successfully",
      data: provider.operating_hours
    });
  } catch (error) {
    console.error("Update operating hours error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update operating hours",
      error: error.message
    });
  }
};

/**
 * Update delivery settings
 */
export const updateDeliverySettings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { delivery_radius, delivery_fee, minimum_order } = req.body;

    const updates = {};
    if (delivery_radius !== undefined) updates.delivery_radius = delivery_radius;
    if (delivery_fee !== undefined) updates.delivery_fee = delivery_fee;
    if (minimum_order !== undefined) updates.minimum_order = minimum_order;

    const provider = await FoodProvider.findOneAndUpdate(
      { user_id: userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Delivery settings updated successfully",
      data: {
        delivery_radius: provider.delivery_radius,
        delivery_fee: provider.delivery_fee,
        minimum_order: provider.minimum_order
      }
    });
  } catch (error) {
    console.error("Update delivery settings error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update delivery settings",
      error: error.message
    });
  }
};

/**
 * Toggle provider status (active/inactive)
 */
export const toggleProviderStatus = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const provider = await FoodProvider.findOne({ user_id: userId });
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider profile not found"
      });
    }

    provider.is_active = !provider.is_active;
    await provider.save();

    return res.status(200).json({
      success: true,
      message: `Provider ${provider.is_active ? 'activated' : 'deactivated'} successfully`,
      data: {
        is_active: provider.is_active
      }
    });
  } catch (error) {
    console.error("Toggle provider status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to toggle provider status",
      error: error.message
    });
  }
};

export default {
  createProviderProfile,
  updateProviderProfile,
  getProviderProfile,
  getProviderById,
  updateOperatingHours,
  updateDeliverySettings,
  toggleProviderStatus
};