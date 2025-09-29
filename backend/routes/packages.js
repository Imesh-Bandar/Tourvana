const express = require('express');
const { body, validationResult } = require('express-validator');
const Package = require('../models/Package');
const { authenticateToken, requireApprovedRole, optionalAuth } = require('../middleware/auth');
const { uploadMultiple } = require('../middleware/upload');
const { uploadMultipleToCloudinary } = require('../utils/cloudinary');

const router = express.Router();

// @route   GET /api/v1/packages
// @desc    Get packages for hotel manager or all active packages
// @access  Private (Hotel Manager) / Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      category = '',
      min_price = '',
      max_price = '',
      duration = '',
      sort = 'created_at'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = {};

    // If authenticated hotel manager, show their packages only
    if (req.user && req.user.hasRole('hotel_manager')) {
      query.hotel_manager_id = req.user._id;
    } else {
      // For public access, only show active packages
      query.is_active = true;
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by price range
    if (min_price || max_price) {
      query.price = {};
      if (min_price) query.price.$gte = parseFloat(min_price);
      if (max_price) query.price.$lte = parseFloat(max_price);
    }

    // Filter by duration
    if (duration) {
      query.duration_days = parseInt(duration);
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'price_asc':
        sortObj.price = 1;
        break;
      case 'price_desc':
        sortObj.price = -1;
        break;
      case 'duration_asc':
        sortObj.duration_days = 1;
        break;
      case 'duration_desc':
        sortObj.duration_days = -1;
        break;
      case 'name_asc':
        sortObj.name = 1;
        break;
      default:
        sortObj.created_at = -1;
    }

    const packages = await Package.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const total = await Package.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: packages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Get packages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch packages'
    });
  }
});

// @route   GET /api/v1/packages/:id
// @desc    Get single package
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    res.json({
      success: true,
      data: package
    });
  } catch (error) {
    console.error('Get package error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch package'
    });
  }
});

// @route   POST /api/v1/packages
// @desc    Create new package
// @access  Private (Hotel Manager only)
router.post('/', authenticateToken, requireApprovedRole('hotel_manager'), uploadMultiple('images'), [
  body('name').trim().isLength({ min: 1, max: 200 }).withMessage('Package name is required and must be less than 200 characters'),
  body('description').trim().isLength({ min: 1, max: 2000 }).withMessage('Description is required and must be less than 2000 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('duration_days').isInt({ min: 1 }).withMessage('Duration must be at least 1 day'),
  body('max_guests').optional().isInt({ min: 1 }).withMessage('Max guests must be at least 1'),
  body('category').optional().isIn(['honeymoon', 'family', 'business', 'adventure', 'luxury', 'budget']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const packageData = {
      ...req.body,
      hotel_manager_id: req.user._id,
      price: parseFloat(req.body.price),
      duration_days: parseInt(req.body.duration_days),
      max_guests: req.body.max_guests ? parseInt(req.body.max_guests) : 2,
      is_active: req.body.is_active !== 'false'
    };

    // Parse included services if provided as string
    if (req.body.included_services && typeof req.body.included_services === 'string') {
      packageData.included_services = req.body.included_services.split(',').map(s => s.trim());
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      try {
        const uploadResults = await uploadMultipleToCloudinary(req.files, 'tourvana/packages');
        packageData.image_urls = uploadResults.map(result => result.url);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: 'Failed to upload package images'
        });
      }
    }

    const package = new Package(packageData);
    await package.save();

    res.status(201).json({
      success: true,
      message: 'Package created successfully',
      data: package
    });
  } catch (error) {
    console.error('Create package error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create package'
    });
  }
});

// @route   PUT /api/v1/packages/:id
// @desc    Update package
// @access  Private (Hotel Manager - own packages only)
router.put('/:id', authenticateToken, requireApprovedRole('hotel_manager'), uploadMultiple('images'), async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    // Check if user owns this package
    if (package.hotel_manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this package'
      });
    }

    const updateData = { ...req.body };
    
    // Parse numeric fields
    if (updateData.price) updateData.price = parseFloat(updateData.price);
    if (updateData.duration_days) updateData.duration_days = parseInt(updateData.duration_days);
    if (updateData.max_guests) updateData.max_guests = parseInt(updateData.max_guests);
    
    // Parse boolean fields
    if (updateData.is_active !== undefined) {
      updateData.is_active = updateData.is_active === 'true';
    }

    // Parse included services
    if (updateData.included_services && typeof updateData.included_services === 'string') {
      updateData.included_services = updateData.included_services.split(',').map(s => s.trim());
    }

    // Handle image uploads
    if (req.files && req.files.length > 0) {
      try {
        const uploadResults = await uploadMultipleToCloudinary(req.files, 'tourvana/packages');
        updateData.image_urls = uploadResults.map(result => result.url);
      } catch (uploadError) {
        return res.status(400).json({
          success: false,
          message: 'Failed to upload package images'
        });
      }
    }

    const updatedPackage = await Package.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Package updated successfully',
      data: updatedPackage
    });
  } catch (error) {
    console.error('Update package error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update package'
    });
  }
});

// @route   DELETE /api/v1/packages/:id
// @desc    Delete package
// @access  Private (Hotel Manager - own packages only)
router.delete('/:id', authenticateToken, requireApprovedRole('hotel_manager'), async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Package not found'
      });
    }

    // Check if user owns this package
    if (package.hotel_manager_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this package'
      });
    }

    await Package.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Package deleted successfully'
    });
  } catch (error) {
    console.error('Delete package error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete package'
    });
  }
});

module.exports = router;