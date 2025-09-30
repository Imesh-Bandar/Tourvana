import Room from '../../models/Hotel_Manager/hotel_rooms.model.js';
import RoomPackage from '../../models/Hotel_Manager/room_package.model.js';
import User from '../../models/Auth/User.Model.js';
import { 
  asyncHandler, 
  AppError, 
  validatePagination, 
  validateNumericRange, 
  validateSortParams,
  validateObjectId,
  sendSuccessResponse,
  sendPaginatedResponse 
} from '../../middleware/errorHandler.js';

/**
 * Public Hotel Controller for browsing rooms and packages
 */

// Get all rooms (public)
export const getAllPublicRooms = asyncHandler(async (req, res) => {
  const {
    search,
    room_type,
    min_price,
    max_price,
    hotel_manager_id,
    location,
    amenities,
    max_occupancy,
    check_in_date,
    check_out_date,
    sort = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 12
  } = req.query;

  // Validate pagination
  const { pageNum, limitNum } = validatePagination(page, limit);

  // Validate price range
  const priceRange = validateNumericRange(min_price, max_price, 'price');

  // Validate sort parameters
  const validSortFields = ['createdAt', 'price_per_night', 'room_type', 'max_occupancy'];
  const { sort: validSort, order: validOrder } = validateSortParams(sort, order, validSortFields);

  // Build filters
  const filters = { is_available: true };

  if (search) {
    filters.$or = [
      { room_type: new RegExp(search.trim(), 'i') },
      { description: new RegExp(search.trim(), 'i') }
    ];
  }

  if (room_type) {
    const validRoomTypes = ['single', 'double', 'suite', 'deluxe', 'presidential', 'family'];
    if (!validRoomTypes.includes(room_type.toLowerCase())) {
      throw new AppError(`Invalid room_type. Must be one of: ${validRoomTypes.join(', ')}`, 400);
    }
    filters.room_type = new RegExp(room_type, 'i');
  }

  if (priceRange.min || priceRange.max) {
    filters.price_per_night = {};
    if (priceRange.min) filters.price_per_night.$gte = priceRange.min;
    if (priceRange.max) filters.price_per_night.$lte = priceRange.max;
  }

  if (hotel_manager_id) {
    validateObjectId(hotel_manager_id, 'hotel_manager_id');
    filters.hotel_manager_id = hotel_manager_id;
  }

  if (location) {
    filters.location = new RegExp(location.trim(), 'i');
  }

  if (amenities) {
    const amenitiesList = amenities.split(',').map(a => a.trim());
    filters.amenities = { $in: amenitiesList };
  }

  if (max_occupancy) {
    const occupancy = parseInt(max_occupancy);
    if (isNaN(occupancy) || occupancy < 1) {
      throw new AppError('Invalid max_occupancy parameter. Must be a positive integer.', 400);
    }
    filters.max_occupancy = { $gte: occupancy };
  }

  // Date availability check (if dates provided)
  if (check_in_date && check_out_date) {
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      throw new AppError('Invalid date format. Use YYYY-MM-DD format.', 400);
    }
    
    if (checkIn >= checkOut) {
      throw new AppError('Check-in date must be before check-out date.', 400);
    }
    
    if (checkIn < new Date().setHours(0, 0, 0, 0)) {
      throw new AppError('Check-in date cannot be in the past.', 400);
    }
    
    // Add availability filter (this would need to check against bookings)
    filters.available_dates = {
      $elemMatch: {
        start_date: { $lte: checkIn },
        end_date: { $gte: checkOut },
        is_booked: false
      }
    };
  }

  // Sorting
  const sortOrder = validOrder === 'desc' ? -1 : 1;
  const sortObj = {};
  sortObj[validSort] = sortOrder;

  // Pagination
  const skip = (pageNum - 1) * limitNum;

  // Execute queries
  const [rooms, total] = await Promise.all([
    Room.find(filters)
      .populate('hotel_manager_id', 'name profile_picture roles location contact_number email average_rating')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Room.countDocuments(filters)
  ]);

  if (total === 0) {
    return sendSuccessResponse(res, {
      rooms: [],
      pagination: {
        current_page: pageNum,
        total_pages: 0,
        total_items: 0,
        items_per_page: limitNum
      }
    }, 'No rooms found matching your criteria.');
  }

  const pagination = {
    current_page: pageNum,
    total_pages: Math.ceil(total / limitNum),
    total_items: total,
    items_per_page: limitNum
  };

  sendPaginatedResponse(res, rooms, pagination, 'Rooms retrieved successfully');
});

// Get room by ID (public)
export const getRoomById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  validateObjectId(id, 'Room ID');

  const room = await Room.findById(id)
    .populate('hotel_manager_id', 'name profile_picture roles location contact_number email average_rating');

  if (!room) {
    throw new AppError('Room not found', 404);
  }

  sendSuccessResponse(res, { room }, 'Room retrieved successfully');
});

// Get rooms by hotel manager (public)
export const getRoomsByHotelManager = asyncHandler(async (req, res) => {
  const { managerId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  validateObjectId(managerId, 'Manager ID');
  const { pageNum, limitNum } = validatePagination(page, limit);

  const skip = (pageNum - 1) * limitNum;

  const [rooms, total] = await Promise.all([
    Room.find({ 
      hotel_manager_id: managerId, 
      is_available: true 
    })
      .populate('hotel_manager_id', 'name profile_picture roles location')
      .sort({ room_type: 1, price_per_night: 1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Room.countDocuments({ 
      hotel_manager_id: managerId, 
      is_available: true 
    })
  ]);

  const pagination = {
    current_page: pageNum,
    total_pages: Math.ceil(total / limitNum),
    total_items: total,
    items_per_page: limitNum
  };

  sendPaginatedResponse(res, rooms, pagination, 'Hotel rooms retrieved successfully');
});

// Get all room packages (public)
export const getAllRoomPackages = asyncHandler(async (req, res) => {
  const {
    search,
    package_type,
    min_price,
    max_price,
    hotel_manager_id,
    location,
    includes_meals,
    includes_spa,
    sort = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 12
  } = req.query;

  // Validate inputs
  const { pageNum, limitNum } = validatePagination(page, limit);
  const priceRange = validateNumericRange(min_price, max_price, 'price');
  
  const validSortFields = ['createdAt', 'package_price', 'package_name', 'duration_nights'];
  const { sort: validSort, order: validOrder } = validateSortParams(sort, order, validSortFields);

  // Build filters
  const filters = { is_active: true };

  if (search) {
    filters.$or = [
      { package_name: new RegExp(search.trim(), 'i') },
      { description: new RegExp(search.trim(), 'i') }
    ];
  }

  if (package_type) {
    filters.package_type = new RegExp(package_type.trim(), 'i');
  }

  if (priceRange.min || priceRange.max) {
    filters.package_price = {};
    if (priceRange.min) filters.package_price.$gte = priceRange.min;
    if (priceRange.max) filters.package_price.$lte = priceRange.max;
  }

  if (hotel_manager_id) {
    validateObjectId(hotel_manager_id, 'hotel_manager_id');
    filters.hotel_manager_id = hotel_manager_id;
  }

  if (location) {
    filters.location = new RegExp(location.trim(), 'i');
  }

  if (includes_meals === 'true') {
    filters.includes_meals = true;
  }

  if (includes_spa === 'true') {
    filters.includes_spa = true;
  }

  // Sorting
  const sortOrder = validOrder === 'desc' ? -1 : 1;
  const sortObj = {};
  sortObj[validSort] = sortOrder;

  // Pagination
  const skip = (pageNum - 1) * limitNum;

  // Execute queries
  const [packages, total] = await Promise.all([
    RoomPackage.find(filters)
      .populate('hotel_manager_id', 'name profile_picture roles location contact_number email average_rating')
      .populate('room_ids', 'room_type price_per_night max_occupancy')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    RoomPackage.countDocuments(filters)
  ]);

  if (total === 0) {
    return sendSuccessResponse(res, {
      packages: [],
      pagination: {
        current_page: pageNum,
        total_pages: 0,
        total_items: 0,
        items_per_page: limitNum
      }
    }, 'No room packages found matching your criteria.');
  }

  const pagination = {
    current_page: pageNum,
    total_pages: Math.ceil(total / limitNum),
    total_items: total,
    items_per_page: limitNum
  };

  sendPaginatedResponse(res, packages, pagination, 'Room packages retrieved successfully');
});

// Get featured rooms (public)
export const getFeaturedRooms = asyncHandler(async (req, res) => {
  const { limit = 8 } = req.query;
  const limitNum = Math.min(20, Math.max(1, parseInt(limit) || 8));

  const rooms = await Room.find({ 
    is_available: true,
    is_featured: true 
  })
    .populate('hotel_manager_id', 'name profile_picture roles location average_rating')
    .sort({ average_rating: -1, total_bookings: -1 })
    .limit(limitNum)
    .lean();

  sendSuccessResponse(res, { rooms }, 'Featured rooms retrieved successfully');
});

// Get featured room packages (public)
export const getFeaturedRoomPackages = asyncHandler(async (req, res) => {
  const { limit = 6 } = req.query;
  const limitNum = Math.min(20, Math.max(1, parseInt(limit) || 6));

  const packages = await RoomPackage.find({ 
    is_active: true,
    is_featured: true 
  })
    .populate('hotel_manager_id', 'name profile_picture roles location average_rating')
    .populate('room_ids', 'room_type price_per_night max_occupancy')
    .sort({ average_rating: -1, total_bookings: -1 })
    .limit(limitNum)
    .lean();

  sendSuccessResponse(res, { packages }, 'Featured room packages retrieved successfully');
});

// Search rooms with advanced filters (public)
export const searchRooms = asyncHandler(async (req, res) => {
  const {
    search,
    location,
    check_in_date,
    check_out_date,
    guests,
    rooms_needed = 1,
    min_price,
    max_price,
    room_type,
    amenities,
    star_rating,
    sort = 'relevance',
    order = 'desc',
    page = 1,
    limit = 12
  } = req.query;

  // Validate inputs
  const { pageNum, limitNum } = validatePagination(page, limit);
  const priceRange = validateNumericRange(min_price, max_price, 'price');

  // Build filters
  const filters = { is_available: true };

  // Text search
  if (search) {
    filters.$or = [
      { room_type: new RegExp(search.trim(), 'i') },
      { description: new RegExp(search.trim(), 'i') },
      { location: new RegExp(search.trim(), 'i') }
    ];
  }

  if (location) {
    filters.location = new RegExp(location.trim(), 'i');
  }

  if (room_type) {
    filters.room_type = new RegExp(room_type.trim(), 'i');
  }

  if (priceRange.min || priceRange.max) {
    filters.price_per_night = {};
    if (priceRange.min) filters.price_per_night.$gte = priceRange.min;
    if (priceRange.max) filters.price_per_night.$lte = priceRange.max;
  }

  if (guests) {
    const guestCount = parseInt(guests);
    if (isNaN(guestCount) || guestCount < 1) {
      throw new AppError('Invalid guests parameter. Must be a positive integer.', 400);
    }
    filters.max_occupancy = { $gte: guestCount };
  }

  if (amenities) {
    const amenitiesList = amenities.split(',').map(a => a.trim());
    filters.amenities = { $all: amenitiesList };
  }

  if (star_rating) {
    const rating = parseInt(star_rating);
    if (isNaN(rating) || rating < 1 || rating > 5) {
      throw new AppError('Invalid star_rating parameter. Must be between 1 and 5.', 400);
    }
    filters['hotel_manager_id.star_rating'] = { $gte: rating };
  }

  // Date availability check
  if (check_in_date && check_out_date) {
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      throw new AppError('Invalid date format. Use YYYY-MM-DD format.', 400);
    }
    
    if (checkIn >= checkOut) {
      throw new AppError('Check-in date must be before check-out date.', 400);
    }
    
    if (checkIn < new Date().setHours(0, 0, 0, 0)) {
      throw new AppError('Check-in date cannot be in the past.', 400);
    }
  }

  // Sorting
  let sortObj = {};
  if (sort === 'relevance') {
    sortObj = { average_rating: -1, total_bookings: -1 };
  } else if (sort === 'price') {
    sortObj.price_per_night = order === 'desc' ? -1 : 1;
  } else if (sort === 'rating') {
    sortObj.average_rating = order === 'desc' ? -1 : 1;
  } else {
    sortObj[sort] = order === 'desc' ? -1 : 1;
  }

  // Pagination
  const skip = (pageNum - 1) * limitNum;

  // Execute query
  const [rooms, total] = await Promise.all([
    Room.find(filters)
      .populate('hotel_manager_id', 'name profile_picture roles location contact_number email average_rating star_rating')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Room.countDocuments(filters)
  ]);

  const pagination = {
    current_page: pageNum,
    total_pages: Math.ceil(total / limitNum),
    total_items: total,
    items_per_page: limitNum
  };

  sendPaginatedResponse(res, rooms, pagination, 'Room search completed successfully');
});

// Get room statistics (public)
export const getRoomStats = asyncHandler(async (req, res) => {
  const [
    totalRooms,
    featuredRooms,
    roomTypes,
    avgPrice,
    totalPackages
  ] = await Promise.all([
    Room.countDocuments({ is_available: true }),
    Room.countDocuments({ is_available: true, is_featured: true }),
    Room.aggregate([
      { $match: { is_available: true } },
      { $group: { _id: '$room_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Room.aggregate([
      { $match: { is_available: true } },
      { $group: { _id: null, avgPrice: { $avg: '$price_per_night' } } }
    ]),
    RoomPackage.countDocuments({ is_active: true })
  ]);

  sendSuccessResponse(res, {
    total_rooms: totalRooms,
    featured_rooms: featuredRooms,
    room_types: roomTypes,
    average_price: avgPrice[0]?.avgPrice || 0,
    total_packages: totalPackages
  }, 'Room statistics retrieved successfully');
});