import TripPackage from '../../models/TourGuide/TripPackage.model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Trip Package Controller for Tour Guides
 */

// Get all trip packages (public)
export const getAllTripPackages = async (req, res) => {
  try {
    const {
      destination,
      tour_type,
      min_price,
      max_price,
      max_days,
      min_rating,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filters = { is_active: true };

    // Apply filters
    if (destination) {
      filters.destination = new RegExp(destination, 'i');
    }
    if (tour_type) {
      filters.tour_type = tour_type;
    }
    if (min_price || max_price) {
      filters.price_per_person = {};
      if (min_price) filters.price_per_person.$gte = parseFloat(min_price);
      if (max_price) filters.price_per_person.$lte = parseFloat(max_price);
    }
    if (max_days) {
      filters['duration.days'] = { $lte: parseInt(max_days) };
    }
    if (min_rating) {
      filters.average_rating = { $gte: parseFloat(min_rating) };
    }

    // Sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = {};
    sortObj[sort] = sortOrder;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const packages = await TripPackage.find(filters)
      .populate('tour_guide_id', 'name profile_picture roles average_rating contact_number email location')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await TripPackage.countDocuments(filters);

    res.json({
      success: true,
      data: {
        packages,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching trip packages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trip packages',
      error: error.message
    });
  }
};

// Get trip package by ID
export const getTripPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    const package = await TripPackage.findById(id)
      .populate('tour_guide_id', 'name profile_picture roles average_rating contact_number email location');

    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Trip package not found'
      });
    }

    res.json({
      success: true,
      data: { package }
    });
  } catch (error) {
    console.error('Error fetching trip package:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trip package',
      error: error.message
    });
  }
};

// Get featured trip packages
export const getFeaturedTripPackages = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const packages = await TripPackage.find({ 
      is_active: true, 
      is_featured: true 
    })
      .populate('tour_guide_id', 'name profile_picture roles average_rating')
      .sort({ average_rating: -1, total_reviews: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { packages }
    });
  } catch (error) {
    console.error('Error fetching featured packages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured packages',
      error: error.message
    });
  }
};

// Get packages by tour guide (for guide dashboard)
export const getPackagesByGuide = async (req, res) => {
  try {
    const guideId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const packages = await TripPackage.find({ tour_guide_id: guideId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await TripPackage.countDocuments({ tour_guide_id: guideId });

    res.json({
      success: true,
      data: {
        packages,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching guide packages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch packages',
      error: error.message
    });
  }
};

// Create new trip package (tour guide only)
export const createTripPackage = async (req, res) => {
  try {
    const guideId = req.user.id;
    
    const packageData = {
      ...req.body,
      tour_guide_id: guideId
    };

    const newPackage = new TripPackage(packageData);
    await newPackage.save();

    const populatedPackage = await TripPackage.findById(newPackage._id)
      .populate('tour_guide_id', 'name profile_picture roles');

    res.status(201).json({
      success: true,
      message: 'Trip package created successfully',
      data: { package: populatedPackage }
    });
  } catch (error) {
    console.error('Error creating trip package:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to create trip package',
      error: error.message
    });
  }
};

// Update trip package (tour guide only)
export const updateTripPackage = async (req, res) => {
  try {
    const { id } = req.params;
    const guideId = req.user.id;

    const package = await TripPackage.findOne({ _id: id, tour_guide_id: guideId });
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Trip package not found or unauthorized'
      });
    }

    const updatedPackage = await TripPackage.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('tour_guide_id', 'name profile_picture roles');

    res.json({
      success: true,
      message: 'Trip package updated successfully',
      data: { package: updatedPackage }
    });
  } catch (error) {
    console.error('Error updating trip package:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to update trip package',
      error: error.message
    });
  }
};

// Delete trip package (tour guide only)
export const deleteTripPackage = async (req, res) => {
  try {
    const { id } = req.params;
    const guideId = req.user.id;

    const package = await TripPackage.findOne({ _id: id, tour_guide_id: guideId });
    
    if (!package) {
      return res.status(404).json({
        success: false,
        message: 'Trip package not found or unauthorized'
      });
    }

    await TripPackage.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Trip package deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting trip package:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete trip package',
      error: error.message
    });
  }
};

// Search trip packages with advanced filters
export const searchTripPackages = async (req, res) => {
  try {
    const {
      search,
      destination,
      tour_type,
      difficulty_level,
      min_price,
      max_price,
      min_days,
      max_days,
      min_rating,
      languages,
      transportation_included,
      accommodation_included,
      meals_included,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filters = { is_active: true };

    // Text search
    if (search) {
      filters.$or = [
        { package_name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { destination: new RegExp(search, 'i') }
      ];
    }

    // Specific filters
    if (destination) filters.destination = new RegExp(destination, 'i');
    if (tour_type) filters.tour_type = tour_type;
    if (difficulty_level) filters.difficulty_level = difficulty_level;
    
    if (min_price || max_price) {
      filters.price_per_person = {};
      if (min_price) filters.price_per_person.$gte = parseFloat(min_price);
      if (max_price) filters.price_per_person.$lte = parseFloat(max_price);
    }

    if (min_days || max_days) {
      filters['duration.days'] = {};
      if (min_days) filters['duration.days'].$gte = parseInt(min_days);
      if (max_days) filters['duration.days'].$lte = parseInt(max_days);
    }

    if (min_rating) filters.average_rating = { $gte: parseFloat(min_rating) };
    if (languages) filters.languages_offered = { $in: languages.split(',') };
    if (transportation_included === 'true') filters.transportation_included = true;
    if (accommodation_included === 'true') filters.accommodation_included = true;
    if (meals_included === 'true') filters.meals_included = true;

    // Sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = {};
    sortObj[sort] = sortOrder;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const packages = await TripPackage.find(filters)
      .populate('tour_guide_id', 'name profile_picture roles average_rating contact_number email location')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await TripPackage.countDocuments(filters);

    res.json({
      success: true,
      data: {
        packages,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        },
        filters_applied: filters
      }
    });
  } catch (error) {
    console.error('Error searching trip packages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search trip packages',
      error: error.message
    });
  }
};

// Get package statistics (for admin/analytics)
export const getPackageStats = async (req, res) => {
  try {
    const totalPackages = await TripPackage.countDocuments({ is_active: true });
    const featuredPackages = await TripPackage.countDocuments({ is_active: true, is_featured: true });
    
    const tourTypes = await TripPackage.aggregate([
      { $match: { is_active: true } },
      { $group: { _id: '$tour_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const avgPrice = await TripPackage.aggregate([
      { $match: { is_active: true } },
      { $group: { _id: null, avgPrice: { $avg: '$price_per_person' } } }
    ]);

    res.json({
      success: true,
      data: {
        total_packages: totalPackages,
        featured_packages: featuredPackages,
        tour_types: tourTypes,
        average_price: avgPrice[0]?.avgPrice || 0
      }
    });
  } catch (error) {
    console.error('Error fetching package stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch package statistics',
      error: error.message
    });
  }
};