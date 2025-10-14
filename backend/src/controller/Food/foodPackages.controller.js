import FoodPackage from '../../models/Food/FoodPackage.model.js';
import FoodBooking from '../../models/Booking/FoodBooking.model.js';
import User from '../../models/Auth/User.Model.js';
import { notifyTouristsAboutNewService } from '../../services/notificationService.js';
import { getFileUrl } from '../../middleware/upload.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Get all food packages for authenticated food provider
 */
export const getAllPackages = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, is_available } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { provider_id: req.user.userId };

    if (category) {
      filter.category = category;
    }

    if (is_available !== undefined) {
      filter.is_available = is_available === 'true';
    }

    const [packages, totalCount] = await Promise.all([
      FoodPackage.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackage.countDocuments(filter)
    ]);

    // Format packages with proper image URLs
    const formattedPackages = packages.map(pkg => ({
      ...pkg.toObject(),
      image_url: pkg.image_url ? (pkg.image_url.startsWith('http') ? pkg.image_url : getFileUrl(pkg.image_url)) : ''
    }));

    res.status(200).json({
      success: true,
      data: formattedPackages,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / pageSize),
        totalCount,
        pageSize
      }
    });

  } catch (error) {
    console.error('Get all packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all food packages for public access
 */
export const getPublicPackages = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, provider_id, is_available = true } = req.query;

    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    // Build filter
    const filter = {};

    if (is_available !== 'all') {
      filter.is_available = is_available === 'true';
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (provider_id) {
      filter.provider_id = provider_id;
    }

    const [packages, totalCount] = await Promise.all([
      FoodPackage.find(filter)
        .populate('provider_id', 'name email contact_number roles profile_picture average_rating')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackage.countDocuments(filter)
    ]);

    // Format packages with proper image URLs
    const formattedPackages = packages.map(pkg => ({
      ...pkg.toObject(),
      image_url: pkg.image_url ? (pkg.image_url.startsWith('http') ? pkg.image_url : getFileUrl(pkg.image_url)) : '',
      provider_id: {
        ...pkg.provider_id.toObject(),
        profile_picture: pkg.provider_id.profile_picture ? (pkg.provider_id.profile_picture.startsWith('http') ? pkg.provider_id.profile_picture : getFileUrl(pkg.provider_id.profile_picture)) : null
      }
    }));

    res.status(200).json({
      success: true,
      count: formattedPackages.length,
      totalCount,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / pageSize),
        pageSize
      },
      data: { packages: formattedPackages }
    });

  } catch (error) {
    console.error('Error fetching public packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get package by ID
 */
export const getPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    const foodPackage = await FoodPackage.findOne({
      _id: id,
      provider_id: req.user.userId
    });

    if (!foodPackage) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.status(200).json({
      success: true,
      data: foodPackage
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
 * Create a new food package
 */
export const createPackage = async (req, res) => {
  try {
    const provider_id = req.user.userId;

    if (!provider_id) {
      return res.status(400).json({
        success: false,
        message: 'Provider ID is required but not found in authentication token'
      });
    }

    const {
      name,
      description,
      price,
      category,
      items,
      serves,
      preparation_time,
      image_url,
      is_available = true
    } = req.body;

    // Validate required fields
    if (!name || !description || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name, description, price, and category are required'
      });
    }

    // Create new food package
    const foodPackage = new FoodPackage({
      provider_id,
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      category: category.trim(),
      items: items || [],
      serves: serves ? parseInt(serves) : 1,
      preparation_time: preparation_time ? parseInt(preparation_time) : 30,
      image_url: image_url || '',
      is_available
    });

    await foodPackage.save();

    // Notify all tourists about the new food package
    try {
      await notifyTouristsAboutNewService(
        provider_id,
        'food_package',
        foodPackage.name,
        foodPackage._id,
        {
          category: foodPackage.category,
          price: foodPackage.price,
          description: foodPackage.description,
          serves: foodPackage.serves
        }
      );
    } catch (notificationError) {
      console.error('Failed to send notifications for new food package:', notificationError);
      // Don't fail the creation if notification fails
    }

    res.status(201).json({
      success: true,
      message: 'Food package created successfully',
      data: foodPackage
    });

  } catch (error) {
    console.error('Create package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating food package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Creation failed'
    });
  }
};

/**
 * Update a food package
 */
export const updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Find the package and verify ownership
    const foodPackage = await FoodPackage.findOne({
      _id: id,
      provider_id: req.user.userId
    });

    if (!foodPackage) {
      return res.status(404).json({
        success: false,
        message: 'Package not found or unauthorized'
      });
    }

    // Update the package
    const updatedPackage = await FoodPackage.findByIdAndUpdate(
      id,
      { ...updateData, provider_id: req.user.userId },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Food package updated successfully',
      data: updatedPackage
    });

  } catch (error) {
    console.error('Update package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating food package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Delete a food package
 */
export const deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    // Find and delete the package (verify ownership)
    const deletedPackage = await FoodPackage.findOneAndDelete({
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
      message: 'Food package deleted successfully'
    });

  } catch (error) {
    console.error('Delete package error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting food package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Deletion failed'
    });
  }
};

/**
 * Toggle food package availability
 */
export const togglePackageAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    const foodPackage = await FoodPackage.findOne({
      _id: id,
      provider_id: req.user.userId
    });

    if (!foodPackage) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    foodPackage.is_available = !foodPackage.is_available;
    await foodPackage.save();

    res.status(200).json({
      success: true,
      message: `Food package ${foodPackage.is_available ? 'enabled' : 'disabled'} successfully`,
      data: foodPackage
    });

  } catch (error) {
    console.error('Toggle availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating availability',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Get all packages for public users (no authentication required)
 */
export const getAllPackagesForPublic = async (req, res) => {
  try {
    const { page = 1, limit = 20, category, provider_id, is_available = true } = req.query;

    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    // Build filter
    const filter = {};

    // Default to only showing available packages
    if (is_available !== 'all') {
      filter.is_available = is_available === 'true';
    }

    if (category && category !== 'all') {
      filter.category = { $regex: new RegExp(category, "i") };
    }

    if (provider_id) {
      filter.provider_id = provider_id;
    }

    // Import models dynamically to avoid circular dependencies
    const { default: FoodPackage } = await import('../../models/Food/FoodPackage.model.js');

    const [packages, totalCount] = await Promise.all([
      FoodPackage.find(filter)
        .populate('provider_id', 'name email contact_number roles')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackage.countDocuments(filter)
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
    console.error('Error fetching public packages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get a package by ID for public users
 */
export const getPackageByIdForPublic = async (req, res) => {
  try {
    const { id } = req.params;

    const { default: FoodPackage } = await import('../../models/Food/FoodPackage.model.js');

    const packageItem = await FoodPackage.findById(id)
      .populate('provider_id', 'name email contact_number roles');

    if (!packageItem) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.status(200).json({
      success: true,
      data: packageItem
    });

  } catch (error) {
    console.error('Error fetching package:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching package',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get packages by category for public users
 */
export const getPackagesByCategoryForPublic = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const { default: FoodPackage } = await import('../../models/Food/FoodPackage.model.js');

    const [packages, totalCount] = await Promise.all([
      FoodPackage.find({
        category: { $regex: new RegExp(category, "i") },
        is_available: true
      })
        .populate('provider_id', 'name email contact_number roles')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackage.countDocuments({
        category: { $regex: new RegExp(category, "i") },
        is_available: true
      })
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
    console.error('Error fetching packages by category:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get packages by provider for public users
 */
export const getPackagesByProviderForPublic = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const { default: FoodPackage } = await import('../../models/Food/FoodPackage.model.js');

    const [packages, totalCount] = await Promise.all([
      FoodPackage.find({
        provider_id: providerId,
        is_available: true
      })
        .populate('provider_id', 'name email contact_number roles')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackage.countDocuments({
        provider_id: providerId,
        is_available: true
      })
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
    console.error('Error fetching packages by provider:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get packages by provider ID
 */
export const getPackagesByProvider = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { page = 1, limit = 20, is_available = true } = req.query;

    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    // Build filter
    const filter = { provider_id: providerId };

    if (is_available !== 'all') {
      filter.is_available = is_available === 'true';
    }

    // Import models dynamically to avoid circular dependencies
    const { default: FoodPackage } = await import('../../models/Food/FoodPackage.model.js');

    const [packages, totalCount] = await Promise.all([
      FoodPackage.find(filter)
        .populate('provider_id', 'name email contact_number roles')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackage.countDocuments(filter)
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
    console.error('Error fetching packages by provider:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching packages by provider',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};




/**
 * Create a booking for a food package
 */
export const createPackageBooking = async (req, res) => {
  try {
    const {
      provider_id,
      package_id,
      quantity = 1,
      booking_date,
      delivery_time,
      service_type,
      delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      special_requests,
      delivery_fee,
      tax
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist || tourist.primary_role !== 'tourist') {
      return res.status(403).json({
        success: false,
        message: 'Only tourists can create food bookings'
      });
    }

    // Validate provider
    const provider = await User.findById(provider_id);
    if (!provider || provider.primary_role !== 'food_provider') {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found'
      });
    }

    // Validate package
    const pkg = await FoodPackage.findById(package_id);
    if (!pkg) {
      return res.status(404).json({
        success: false,
        message: 'Food package not found'
      });
    }
    if (!pkg.is_available) {
      return res.status(400).json({
        success: false,
        message: 'Selected package is not available'
      });
    }

    const qty = parseInt(quantity, 10) || 1;
    const subtotal = (pkg.price || 0) * qty;
    const totalAmount = subtotal + (delivery_fee || 0) + (tax || 0);

    // Create booking
    const booking = new FoodBooking({
      tourist_id: req.user.userId,
      provider_id,
      package_id,
      items: [], // Empty items array for package bookings
      booking_date,
      delivery_time,
      service_type: service_type || 'delivery',
      delivery_address: typeof delivery_address === 'string'
        ? { street: delivery_address }
        : delivery_address,
      contact_name,
      contact_email,
      contact_phone,
      special_requests: special_requests || '',
      subtotal,
      delivery_fee: delivery_fee || 0,
      tax: tax || 0,
      total_amount: totalAmount
    });

    await booking.save();

    // Notify provider by email (non-blocking)
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Food Package Booking',
        template: 'food_package_order_notification',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          package_name: pkg.name,
          quantity: qty,
          total_amount: totalAmount,
          delivery_date: booking_date,
          delivery_time
        }
      });
    } catch (emailError) {
      console.error('Failed to send package booking email:', emailError);
    }

    // Populate and return booking
    const populatedBooking = await FoodBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number roles');

    res.status(201).json({
      success: true,
      message: 'Package booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create package booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating package booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};


export const getTouristFoodBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page, 10);
    const pageSize = Math.min(parseInt(limit, 10) || 10, 50);
    const skip = (pageNum - 1) * pageSize;

    // Ensure authenticated user is a tourist (optional safety)
    const user = await User.findById(req.user.userId).select('primary_role');
    if (!user || user.primary_role !== 'tourist') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const filter = { tourist_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      FoodBooking.find(filter)
        .populate('provider_id', 'name email contact_number roles')
        .populate('items.menu_item_id', 'name image_url price')
        .populate('package_id', 'name price items') // package snapshot/ref if present
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodBooking.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize) || 1,
          totalCount,
          pageSize
        }
      }
    });
  } catch (error) {
    console.error('Get tourist food bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};
// ...existing code...

