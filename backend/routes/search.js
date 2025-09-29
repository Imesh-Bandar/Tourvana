const express = require('express');
const User = require('../models/User');
const Event = require('../models/Event');
const Room = require('../models/Room');
const Package = require('../models/Package');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/v1/search/tour-guides
// @desc    Search tour guides
// @access  Public
router.get('/tour-guides', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      location = '',
      from = '',
      to = '',
      specialization = '',
      min_rate = '',
      max_rate = '',
      featured = '',
      sort = 'rating_desc'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = {
      primary_role: 'tour_guide',
      verification_status: 'verified',
      is_active: true,
      'roles.tour_guide.approval_status': 'approved'
    };

    // Filter by location
    if (location) {
      query['roles.tour_guide.location'] = { $regex: location, $options: 'i' };
    }

    // Filter by specialization
    if (specialization) {
      query['roles.tour_guide.specializations'] = { $in: [new RegExp(specialization, 'i')] };
    }

    // Filter by hourly rate
    if (min_rate || max_rate) {
      query['roles.tour_guide.hourly_rate'] = {};
      if (min_rate) query['roles.tour_guide.hourly_rate'].$gte = parseFloat(min_rate);
      if (max_rate) query['roles.tour_guide.hourly_rate'].$lte = parseFloat(max_rate);
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'rating_desc':
        sortObj.rating = -1;
        break;
      case 'price_asc':
        sortObj['roles.tour_guide.hourly_rate'] = 1;
        break;
      case 'price_desc':
        sortObj['roles.tour_guide.hourly_rate'] = -1;
        break;
      case 'experience_desc':
        sortObj['roles.tour_guide.experience_years'] = -1;
        break;
      default:
        sortObj.created_at = -1;
    }

    const tourGuides = await User.find(query)
      .select('-password')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    // Transform data for frontend
    const transformedGuides = tourGuides.map(guide => ({
      _id: guide._id,
      name: guide.name,
      email: guide.email,
      profile_picture: guide.profile_picture,
      rating: guide.rating,
      review_count: guide.review_count,
      location: guide.roles.tour_guide.location,
      bio: guide.roles.tour_guide.bio,
      hourly_rate: guide.roles.tour_guide.hourly_rate,
      experience_years: guide.roles.tour_guide.experience_years,
      languages: guide.roles.tour_guide.languages,
      specializations: guide.roles.tour_guide.specializations,
      price: guide.roles.tour_guide.hourly_rate
    }));

    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: transformedGuides,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Search tour guides error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search tour guides'
    });
  }
});

// @route   GET /api/v1/search/events
// @desc    Search events
// @access  Public
router.get('/events', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      location = '',
      from = '',
      to = '',
      category = '',
      featured = '',
      sort = 'event_date'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = { is_active: true };

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by date range
    if (from || to) {
      query.event_date = {};
      if (from) query.event_date.$gte = new Date(from);
      if (to) query.event_date.$lte = new Date(to);
    }

    // Filter by category
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    // Filter featured events
    if (featured === 'true') {
      query.is_featured = true;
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
      case 'newest':
        sortObj.created_at = -1;
        break;
      default:
        sortObj.event_date = 1;
    }

    const events = await Event.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const total = await Event.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: events,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Search events error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search events'
    });
  }
});

// @route   GET /api/v1/search/hotels
// @desc    Search hotels (rooms)
// @access  Public
router.get('/hotels', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      location = '',
      from = '',
      to = '',
      guests = '',
      min_price = '',
      max_price = '',
      sort = 'price_asc'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = { is_available: true };

    // Filter by capacity
    if (guests) {
      query.capacity = { $gte: parseInt(guests) };
    }

    // Filter by price range
    if (min_price || max_price) {
      query.price_per_night = {};
      if (min_price) query.price_per_night.$gte = parseFloat(min_price);
      if (max_price) query.price_per_night.$lte = parseFloat(max_price);
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'price_asc':
        sortObj.price_per_night = 1;
        break;
      case 'price_desc':
        sortObj.price_per_night = -1;
        break;
      case 'capacity_desc':
        sortObj.capacity = -1;
        break;
      default:
        sortObj.created_at = -1;
    }

    const rooms = await Room.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    // Transform data to match hotel search format
    const transformedRooms = rooms.map(room => ({
      _id: room._id,
      name: `${room.room_type} - Room ${room.room_number}`,
      title: `${room.room_type} - Room ${room.room_number}`,
      description: room.description,
      price: room.price_per_night,
      capacity: room.capacity,
      amenities: room.amenities,
      image_url: room.image_urls?.[0],
      image_urls: room.image_urls,
      location: room.hotel_manager_id?.roles?.hotel_manager?.hotel_address || 'Location not specified',
      hotel_name: room.hotel_manager_id?.roles?.hotel_manager?.hotel_name || 'Hotel'
    }));

    const total = await Room.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: transformedRooms,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Search hotels error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search hotels'
    });
  }
});

// @route   GET /api/v1/search/food-providers
// @desc    Search food providers
// @access  Public
router.get('/food-providers', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      location = '',
      cuisine = '',
      sort = 'rating_desc'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    let query = {
      primary_role: 'food_provider',
      verification_status: 'verified',
      is_active: true,
      'roles.food_provider.approval_status': 'approved'
    };

    // Filter by location
    if (location) {
      query['roles.food_provider.location'] = { $regex: location, $options: 'i' };
    }

    // Filter by cuisine type
    if (cuisine) {
      query['roles.food_provider.cuisine_types'] = { $in: [new RegExp(cuisine, 'i')] };
    }

    // Build sort object
    let sortObj = {};
    switch (sort) {
      case 'rating_desc':
        sortObj.rating = -1;
        break;
      case 'newest':
        sortObj.created_at = -1;
        break;
      default:
        sortObj.rating = -1;
    }

    const foodProviders = await User.find(query)
      .select('-password')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    // Transform data for frontend
    const transformedProviders = foodProviders.map(provider => ({
      _id: provider._id,
      name: provider.roles.food_provider.restaurant_name,
      title: provider.roles.food_provider.restaurant_name,
      email: provider.email,
      profile_picture: provider.profile_picture,
      rating: provider.rating,
      review_count: provider.review_count,
      location: provider.roles.food_provider.location,
      description: `Serving ${provider.roles.food_provider.cuisine_types?.join(', ')} cuisine`,
      cuisine_types: provider.roles.food_provider.cuisine_types,
      contact_number: provider.roles.food_provider.contact_number
    }));

    const total = await User.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    res.json({
      success: true,
      data: transformedProviders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages
      }
    });
  } catch (error) {
    console.error('Search food providers error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search food providers'
    });
  }
});

// @route   GET /api/v1/search/provider/:providerId
// @desc    Get provider details
// @access  Public
router.get('/provider/:providerId', async (req, res) => {
  try {
    const { providerId } = req.params;

    const provider = await User.findById(providerId).select('-password');
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'Provider not found'
      });
    }

    // Transform based on provider type
    let transformedProvider = {
      _id: provider._id,
      name: provider.name,
      email: provider.email,
      profile_picture: provider.profile_picture,
      rating: provider.rating,
      review_count: provider.review_count,
      primary_role: provider.primary_role
    };

    // Add role-specific data
    if (provider.roles && provider.roles[provider.primary_role]) {
      const roleData = provider.roles[provider.primary_role];
      transformedProvider = { ...transformedProvider, ...roleData };
    }

    res.json({
      success: true,
      data: transformedProvider
    });
  } catch (error) {
    console.error('Get provider details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch provider details'
    });
  }
});

module.exports = router;