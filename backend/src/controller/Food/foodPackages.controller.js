import MealPackage from '../../models/Food/FoodPackages.Model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Get all food packages for tourists (public access)
 */
export const getAllPackagesForTourists = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search_query,
      category,
      provider_id,
      min_price,
      max_price,
      dietary_info,
      is_available = true
    } = req.query;

    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    // Build filter
    const filter = {};

    if (is_available !== 'all') {
      filter.is_available = is_available === 'true';
    }

    if (provider_id) {
      filter.provider_id = provider_id;
    }

    if (search_query) {
      filter.$or = [
        { package_name: { $regex: new RegExp(search_query, 'i') } },
        { display_name: { $regex: new RegExp(search_query, 'i') } },
        { description: { $regex: new RegExp(search_query, 'i') } }
      ];
    }

    if (category) {
      filter.package_type = { $regex: new RegExp(category, 'i') };
    }

    if (min_price || max_price) {
      filter.$or = [
        ...(filter.$or || []),
        {
          $or: [
            {
              'discounted_price.$numberDecimal': {
                ...(min_price && { $gte: parseFloat(min_price) }),
                ...(max_price && { $lte: parseFloat(max_price) })
              }
            },
            {
              'total_price.$numberDecimal': {
                ...(min_price && { $gte: parseFloat(min_price) }),
                ...(max_price && { $lte: parseFloat(max_price) })
              }
            }
          ]
        }
      ];
    }

    const [packages, totalCount] = await Promise.all([
      MealPackage.find(filter)
        .populate('provider_id', 'name email contact_number roles')
        .populate('food_items.item_id', 'name price image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      MealPackage.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: packages.length,
      totalCount,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / pageSize),
        pageSize
      },
      data: packages
    });

  } catch (error) {
    console.error('Error fetching all food packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all packages for authenticated food provider
 */
export const getAllPackages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { provider_id: req.user.userId };

    const [packages, totalCount] = await Promise.all([
      MealPackage.find(filter)
        .populate('food_items.item_id', 'name price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      MealPackage.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        packages,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get all packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Create a new food package (Food Provider only)
 */
export const createPackage = async (req, res) => {
  try {
    const {
      package_name,
      display_name,
      description,
      package_type,
      food_items,
      total_price,
      discounted_price,
      image_url,
      is_available = true
    } = req.body;

    // Validate required fields
    if (!package_name || !display_name || !package_type || !food_items || food_items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Package name, display name, type, and food items are required'
      });
    }

    // Create new package
    const newPackage = new MealPackage({
      provider_id: req.user.userId,
      package_name: package_name.trim(),
      display_name: display_name.trim(),
      description: description || '',
      package_type,
      food_items,
      total_price,
      discounted_price,
      image_url: image_url || '',
      is_available
    });

    await newPackage.save();

    // Populate and return
    const populatedPackage = await MealPackage.findById(newPackage._id)
      .populate('food_items.item_id', 'name price');

    res.status(201).json({
      success: true,
      message: 'Food package created successfully',
      data: populatedPackage
    });

  } catch (error) {
    console.error('Create package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Creation failed'
    });
  }
};

/**
 * Update a food package (Food Provider only)
 */
export const updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Find and update the package (verify ownership)
    const updatedPackage = await MealPackage.findOneAndUpdate(
      { _id: id, provider_id: req.user.userId },
      updateData,
      { new: true, runValidators: true }
    ).populate('food_items.item_id', 'name price');

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: 'Package not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Package updated successfully',
      data: updatedPackage
    });

  } catch (error) {
    console.error('Update package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Delete a food package (Food Provider only)
 */
export const deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    // Find and delete the package (verify ownership)
    const deletedPackage = await MealPackage.findOneAndDelete({
      _id: id,
      provider_id: req.user.userId
    });

    if (!deletedPackage) {
      return res.status(404).json({
        success: false,
        message: 'Package not found or unauthorized'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Package deleted successfully'
    });

  } catch (error) {
    console.error('Delete package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Deletion failed'
    });
  }
};

/**
 * Get a single package by ID (Food Provider only)
 */
export const getPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    const packageData = await MealPackage.findOne({
      _id: id,
      provider_id: req.user.userId
    }).populate('food_items.item_id', 'name price description');

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.status(200).json({
      success: true,
      data: packageData
    });

  } catch (error) {
    console.error('Get package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get a single package by ID for tourists (public access)
 */
export const getPackageByIdForTourists = async (req, res) => {
  try {
    const { id } = req.params;

    const packageData = await MealPackage.findOne({
      _id: id,
      is_available: true
    })
      .populate('provider_id', 'name email contact_number roles')
      .populate('food_items.item_id', 'name price description image_url category dietary_info');

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: 'Package not found or not available'
      });
    }

    res.status(200).json({
      success: true,
      data: packageData
    });

  } catch (error) {
    console.error('Get package by ID for tourists error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

export default {
  getAllPackagesForTourists,
  getPackageByIdForTourists,
  getAllPackages,
  createPackage,
  updatePackage,
  deletePackage,
  getPackageById
};

