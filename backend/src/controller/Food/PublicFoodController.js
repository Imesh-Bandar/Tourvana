//import FoodItem from '../../models/Food/FoodItem.Model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Public Food Controller for browsing food items
 */

// Get all food items (public)
export const getAllPublicFoodItems = async (req, res) => {
  try {
    const {
      search,
      category,
      cuisine_type,
      min_price,
      max_price,
      provider_id,//import FoodItem from '../../models/Food/FoodItem.Model.js';
import FoodItem from '../../models/FoodItem.Model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Public Food Controller for browsing food items
 */

// Get all food items (public)
export const getAllPublicFoodItems = async (req, res) => {
  try {
    const {
      search,
      category,
      cuisine_type,
      min_price,
      max_price,
      provider_id,
      location,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filters = { is_available: true };

    // Apply filters
    if (search) {
      filters.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    if (category) filters.category = category;
    if (cuisine_type) filters.cuisine_type = cuisine_type;
    if (provider_id) filters.provider_id = provider_id;

    if (min_price || max_price) {
      filters.price = {};
      if (min_price) filters.price.$gte = parseFloat(min_price);
      if (max_price) filters.price.$lte = parseFloat(max_price);
    }

    // Sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = {};
    sortObj[sort] = sortOrder;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const foodItems = await FoodItem.find(filters)
      .populate('provider_id', 'name profile_picture roles location contact_number email')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodItem.countDocuments(filters);

    res.json({
      success: true,
      data: {
        food_items: foodItems,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food items',
      error: error.message
    });
  }
};

// Get food item by ID (public)
export const getFoodItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const foodItem = await FoodItem.findById(id)
      .populate('provider_id', 'name profile_picture roles location contact_number email average_rating');

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    res.json({
      success: true,
      data: { food_item: foodItem }
    });
  } catch (error) {
    console.error('Error fetching food item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food item',
      error: error.message
    });
  }
};

// Get food items by provider (public)
export const getFoodItemsByProvider = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const foodItems = await FoodItem.find({ 
      provider_id: providerId, 
      is_available: true 
    })
      .populate('provider_id', 'name profile_picture roles location')
      .sort({ category: 1, name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodItem.countDocuments({ 
      provider_id: providerId, 
      is_available: true 
    });

    res.json({
      success: true,
      data: {
        food_items: foodItems,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching provider food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch provider food items',
      error: error.message
    });
  }
};

// Get featured food items (public)
export const getFeaturedFoodItems = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const foodItems = await FoodItem.find({ 
      is_available: true,
      is_featured: true 
    })
      .populate('provider_id', 'name profile_picture roles location')
      .sort({ average_rating: -1, total_orders: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { food_items: foodItems }
    });
  } catch (error) {
    console.error('Error fetching featured food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured food items',
      error: error.message
    });
  }
};

// Get food categories (public)
export const getFoodCategories = async (req, res) => {
  try {
    const categories = await FoodItem.aggregate([
      { $match: { is_available: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Error fetching food categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food categories',
      error: error.message
    });
  }
};

// Get cuisine types (public)
export const getCuisineTypes = async (req, res) => {
  try {
    const cuisineTypes = await FoodItem.aggregate([
      { $match: { is_available: true } },
      { $group: { _id: '$cuisine_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { cuisine_types: cuisineTypes }
    });
  } catch (error) {
    console.error('Error fetching cuisine types:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cuisine types',
      error: error.message
    });
  }
};

// Search food items (public)
export const searchFoodItems = async (req, res) => {
  try {
    const {
      search,
      category,
      cuisine_type,
      min_price,
      max_price,
      location,
      dietary_restrictions,
      sort = 'relevance',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filters = { is_available: true };

    // Text search
    if (search) {
      filters.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { ingredients: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Specific filters
    if (category) filters.category = category;
    if (cuisine_type) filters.cuisine_type = cuisine_type;
    
    if (min_price || max_price) {
      filters.price = {};
      if (min_price) filters.price.$gte = parseFloat(min_price);
      if (max_price) filters.price.$lte = parseFloat(max_price);
    }

    if (dietary_restrictions) {
      const restrictions = dietary_restrictions.split(',');
      filters.dietary_info = { $in: restrictions };
    }

    // Sorting
    let sortObj = {};
    if (sort === 'relevance') {
      sortObj = { average_rating: -1, total_orders: -1 };
    } else if (sort === 'price') {
      sortObj.price = order === 'desc' ? -1 : 1;
    } else if (sort === 'rating') {
      sortObj.average_rating = order === 'desc' ? -1 : 1;
    } else {
      sortObj[sort] = order === 'desc' ? -1 : 1;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const foodItems = await FoodItem.find(filters)
      .populate('provider_id', 'name profile_picture roles location contact_number email average_rating')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodItem.countDocuments(filters);

    res.json({
      success: true,
      data: {
        food_items: foodItems,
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
    console.error('Error searching food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search food items',
      error: error.message
    });
  }
};
      location,
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filters = { is_available: true };

    // Apply filters
    if (search) {
      filters.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    if (category) filters.category = category;
    if (cuisine_type) filters.cuisine_type = cuisine_type;
    if (provider_id) filters.provider_id = provider_id;

    if (min_price || max_price) {
      filters.price = {};
      if (min_price) filters.price.$gte = parseFloat(min_price);
      if (max_price) filters.price.$lte = parseFloat(max_price);
    }

    // Sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = {};
    sortObj[sort] = sortOrder;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const foodItems = await FoodItem.find(filters)
      .populate('provider_id', 'name profile_picture roles location contact_number email')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodItem.countDocuments(filters);

    res.json({
      success: true,
      data: {
        food_items: foodItems,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food items',
      error: error.message
    });
  }
};

// Get food item by ID (public)
export const getFoodItemById = async (req, res) => {
  try {
    const { id } = req.params;

    const foodItem = await FoodItem.findById(id)
      .populate('provider_id', 'name profile_picture roles location contact_number email average_rating');

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    res.json({
      success: true,
      data: { food_item: foodItem }
    });
  } catch (error) {
    console.error('Error fetching food item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food item',
      error: error.message
    });
  }
};

// Get food items by provider (public)
export const getFoodItemsByProvider = async (req, res) => {
  try {
    const { providerId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const foodItems = await FoodItem.find({ 
      provider_id: providerId, 
      is_available: true 
    })
      .populate('provider_id', 'name profile_picture roles location')
      .sort({ category: 1, name: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodItem.countDocuments({ 
      provider_id: providerId, 
      is_available: true 
    });

    res.json({
      success: true,
      data: {
        food_items: foodItems,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(total / parseInt(limit)),
          total_items: total,
          items_per_page: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching provider food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch provider food items',
      error: error.message
    });
  }
};

// Get featured food items (public)
export const getFeaturedFoodItems = async (req, res) => {
  try {
    const { limit = 8 } = req.query;

    const foodItems = await FoodItem.find({ 
      is_available: true,
      is_featured: true 
    })
      .populate('provider_id', 'name profile_picture roles location')
      .sort({ average_rating: -1, total_orders: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { food_items: foodItems }
    });
  } catch (error) {
    console.error('Error fetching featured food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured food items',
      error: error.message
    });
  }
};

// Get food categories (public)
export const getFoodCategories = async (req, res) => {
  try {
    const categories = await FoodItem.aggregate([
      { $match: { is_available: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    console.error('Error fetching food categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food categories',
      error: error.message
    });
  }
};

// Get cuisine types (public)
export const getCuisineTypes = async (req, res) => {
  try {
    const cuisineTypes = await FoodItem.aggregate([
      { $match: { is_available: true } },
      { $group: { _id: '$cuisine_type', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { cuisine_types: cuisineTypes }
    });
  } catch (error) {
    console.error('Error fetching cuisine types:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cuisine types',
      error: error.message
    });
  }
};

// Search food items (public)
export const searchFoodItems = async (req, res) => {
  try {
    const {
      search,
      category,
      cuisine_type,
      min_price,
      max_price,
      location,
      dietary_restrictions,
      sort = 'relevance',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filters = { is_available: true };

    // Text search
    if (search) {
      filters.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { ingredients: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Specific filters
    if (category) filters.category = category;
    if (cuisine_type) filters.cuisine_type = cuisine_type;
    
    if (min_price || max_price) {
      filters.price = {};
      if (min_price) filters.price.$gte = parseFloat(min_price);
      if (max_price) filters.price.$lte = parseFloat(max_price);
    }

    if (dietary_restrictions) {
      const restrictions = dietary_restrictions.split(',');
      filters.dietary_info = { $in: restrictions };
    }

    // Sorting
    let sortObj = {};
    if (sort === 'relevance') {
      sortObj = { average_rating: -1, total_orders: -1 };
    } else if (sort === 'price') {
      sortObj.price = order === 'desc' ? -1 : 1;
    } else if (sort === 'rating') {
      sortObj.average_rating = order === 'desc' ? -1 : 1;
    } else {
      sortObj[sort] = order === 'desc' ? -1 : 1;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const foodItems = await FoodItem.find(filters)
      .populate('provider_id', 'name profile_picture roles location contact_number email average_rating')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FoodItem.countDocuments(filters);

    res.json({
      success: true,
      data: {
        food_items: foodItems,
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
    console.error('Error searching food items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search food items',
      error: error.message
    });
  }
};