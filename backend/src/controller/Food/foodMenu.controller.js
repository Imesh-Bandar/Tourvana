import FoodItem from '../../models/Food/FoodMenu.Model.js';
import User from '../../models/Auth/User.Model.js';
import { notifyTouristsAboutNewService } from '../../services/notificationService.js';
import { getFileUrl } from '../../middleware/upload.js';

/**
 * Get all food items for authenticated food provider
 */
export const getAllMenuItems = async (req, res) => {
    try {
        // Check if this is a public or authenticated request
        const isPublicRequest = !req.user;

        let query = {};

        // For authenticated requests from food providers, filter by their ID
        if (req.user && req.user.primary_role === 'food_provider') {
            query.provider_id = req.user._id || req.user.userId;
        }

        // If is_available parameter is provided, filter by that
        if (req.query.is_available !== undefined) {
            query.is_available = req.query.is_available === 'true';
        }

        // For public requests, only show available items
        if (isPublicRequest) {
            query.is_available = true;
        }

        const menuItems = await FoodItem.find(query)
            .populate('provider_id', 'name email profile_picture')
            .sort({ createdAt: -1 });

        // Format menu items with proper image URLs
        const formattedMenuItems = menuItems.map(item => ({
            ...item.toObject(),
            image_url: item.image_url ? (item.image_url.startsWith('http') ? item.image_url : getFileUrl(item.image_url)) : '',
            provider_id: {
                ...item.provider_id.toObject(),
                profile_picture: item.provider_id.profile_picture ? (item.provider_id.profile_picture.startsWith('http') ? item.provider_id.profile_picture : getFileUrl(item.provider_id.profile_picture)) : null
            }
        }));

        return res.status(200).json({
            success: true,
            message: "Menu items retrieved successfully",
            data: { menuItems: formattedMenuItems }
        });
    } catch (error) {
        console.error('Get all menu items error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching menu items',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get all food items for tourists (public access)
 */
export const getAllFoodItemsForTourists = async (req, res) => {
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

        // Import the FoodItem model
        const { default: FoodItem } = await import('../../models/Food/FoodMenu.Model.js');

        const [items, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            count: items.length,
            totalCount,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(totalCount / pageSize),
                pageSize
            },
            data: items
        });

    } catch (error) {
        console.error('Error fetching all food items:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Create a new food item (Food Provider only)
 */
export const createFoodItem = async (req, res) => {
    try {
        // Extract provider_id directly from the authenticated user
        const provider_id = req.user.userId || req.user._id || req.user.id;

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
            image_url,
            ingredients,
            dietary_info,
            preparation_time,
            is_available = true
        } = req.body;

        // Validate required fields
        if (!name || !description || !price || !category) {
            return res.status(400).json({
                success: false,
                message: 'Name, description, price, and category are required'
            });
        }

        // Create new food item with explicitly set provider_id
        const foodItem = new FoodItem({
            provider_id, // Set provider_id from authentication
            name: name.trim(),
            description: description.trim(),
            price: parseFloat(price),
            category: category.toLowerCase().trim(),
            image_url: image_url || '',
            ingredients: ingredients || [],
            dietary_info: dietary_info || [],
            preparation_time: preparation_time || '',
            is_available
        });

        console.log("Creating food item with provider_id:", provider_id);

        await foodItem.save();

        // Notify all tourists about the new food service
        try {
            await notifyTouristsAboutNewService(
                provider_id,
                'food',
                foodItem.name,
                foodItem._id,
                {
                    category: foodItem.category,
                    price: foodItem.price,
                    description: foodItem.description
                }
            );
        } catch (notificationError) {
            console.error('Failed to send notifications for new food item:', notificationError);
            // Don't fail the creation if notification fails
        }

        res.status(201).json({
            success: true,
            message: 'Food item created successfully',
            data: foodItem
        });

    } catch (error) {
        console.error('Create food item error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating food item',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Creation failed'
        });
    }
};

/**
 * Update a food item (Food Provider only)
 */
export const updateFoodItem = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Find the food item and verify ownership
        const foodItem = await FoodItem.findOne({
            _id: id,
            provider_id: req.user.userId
        });

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: 'Food item not found or unauthorized'
            });
        }

        // Update the food item
        const updatedItem = await FoodItem.findByIdAndUpdate(
            id,
            { ...updateData, provider_id: req.user.userId },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Food item updated successfully',
            data: updatedItem
        });

    } catch (error) {
        console.error('Update food item error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating food item',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
        });
    }
};

/**
 * Delete a food item (Food Provider only)
 */
export const deleteFoodItem = async (req, res) => {
    try {
        const { id } = req.params;

        // Find and delete the food item (verify ownership)
        const deletedItem = await FoodItem.findOneAndDelete({
            _id: id,
            provider_id: req.user.userId
        });

        if (!deletedItem) {
            return res.status(404).json({
                success: false,
                message: 'Food item not found or unauthorized'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Food item deleted successfully'
        });

    } catch (error) {
        console.error('Delete food item error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting food item',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Deletion failed'
        });
    }
};

/**
 * Get a single food item by ID (Food Provider only)
 */
export const getFoodItemById = async (req, res) => {
    try {
        const { id } = req.params;

        const foodItem = await FoodItem.findOne({
            _id: id,
            provider_id: req.user.userId
        });

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: 'Food item not found'
            });
        }

        res.status(200).json({
            success: true,
            data: foodItem
        });

    } catch (error) {
        console.error('Get food item error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food item',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Search food items by category (Food Provider only)
 */
export const searchByCategory = async (req, res) => {
    try {
        const { category } = req.query;

        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Category parameter is required'
            });
        }

        const filter = {
            provider_id: req.user.userId,
            category: new RegExp(category, 'i')
        };

        const items = await FoodItem.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            data: items
        });

    } catch (error) {
        console.error('Search by category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching food items',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Search failed'
        });
    }
};

/**
 * Toggle food item availability (Food Provider only)
 */
export const toggleAvailability = async (req, res) => {
    try {
        const { id } = req.params;

        const foodItem = await FoodItem.findOne({
            _id: id,
            provider_id: req.user.userId
        });

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: 'Food item not found'
            });
        }

        foodItem.is_available = !foodItem.is_available;
        await foodItem.save();

        res.status(200).json({
            success: true,
            message: `Food item ${foodItem.is_available ? 'enabled' : 'disabled'} successfully`,
            data: foodItem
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
 * Get all food items (alias for getAllMenuItems)
 */
export const getAllFoodItems = getAllMenuItems;

/**
 * Get food items by category for tourists
 */
export const getFoodItemsByCategoryForTourists = async (req, res) => {
    try {
        const { category, page = 1, limit = 20 } = req.query;

        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Category is required'
            });
        }

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        const filter = {
            category: new RegExp(category, 'i'),
            is_available: true
        };

        const [menuItems, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            message: "Food items fetched successfully",
            count: menuItems.length,
            data: menuItems,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(totalCount / pageSize),
                totalCount,
                pageSize
            }
        });

    } catch (error) {
        console.error('Get food items by category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items by category',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get food items by provider for tourists
 */
export const getFoodItemsByProviderForTourists = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { page = 1, limit = 20, category, is_available = true } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = { provider_id: providerId };

        if (is_available !== 'all') {
            filter.is_available = is_available === 'true';
        }

        if (category && category !== 'all') {
            filter.category = category;
        }

        const [items, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            message: "Provider food items fetched successfully",
            count: items.length,
            totalCount,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(totalCount / pageSize),
                pageSize
            },
            data: items
        });

    } catch (error) {
        console.error('Error fetching food items by provider:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get single food item by ID for tourists
 */
export const getFoodItemByIdForTourists = async (req, res) => {
    try {
        const { id } = req.params;

        const menuItem = await FoodItem.findOne({
            _id: id,
            is_available: true
        }).populate('provider_id', 'name email contact_number roles');

        if (!menuItem) {
            return res.status(404).json({
                success: false,
                message: 'Food item not found or not available'
            });
        }

        res.status(200).json({
            success: true,
            data: menuItem
        });

    } catch (error) {
        console.error('Get food item by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food item',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Search food items for tourists
 */
export const searchFoodItemsForTourists = async (req, res) => {
    try {
        const {
            search,
            category,
            price_min,
            price_max,
            provider_id,
            location,
            page = 1,
            limit = 20
        } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = { is_available: true };

        // Add search functionality
        if (search) {
            filter.$or = [
                { name: { $regex: new RegExp(search, "i") } },
                { description: { $regex: new RegExp(search, "i") } },
                { ingredients: { $in: [new RegExp(search, "i")] } }
            ];
        }

        if (category && category !== 'all') {
            filter.category = { $regex: new RegExp(category, "i") };
        }

        if (price_min || price_max) {
            filter.price = {};
            if (price_min) filter.price.$gte = parseFloat(price_min);
            if (price_max) filter.price.$lte = parseFloat(price_max);
        }

        if (provider_id) {
            filter.provider_id = provider_id;
        }

        const [items, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            message: "Food items search completed",
            count: items.length,
            totalCount,
            pagination: {
                currentPage: pageNum,
                totalPages: Math.ceil(totalCount / pageSize),
                pageSize
            },
            data: items
        });

    } catch (error) {
        console.error("Error searching food items for tourists:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while searching food items",
            error: error.message
        });
    }
};

/**
 * Get food category count for the authenticated food provider
 */
export const getFoodCategoryCount = async (req, res) => {
    try {
        const providerId = req.user.userId;

        // Aggregate food items by category for this provider
        const categoryStats = await FoodItem.aggregate([
            { $match: { provider_id: providerId } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    available: {
                        $sum: {
                            $cond: [{ $eq: ['$is_available', true] }, 1, 0]
                        }
                    },
                    unavailable: {
                        $sum: {
                            $cond: [{ $eq: ['$is_available', false] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get total count
        const totalItems = await FoodItem.countDocuments({ provider_id: providerId });
        const availableItems = await FoodItem.countDocuments({
            provider_id: providerId,
            is_available: true
        });

        res.status(200).json({
            success: true,
            data: {
                totalItems,
                availableItems,
                unavailableItems: totalItems - availableItems,
                categoryStats
            }
        });

    } catch (error) {
        console.error('Get food category count error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching category statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get food items by availability status
 */
export const getFoodItemsByAvailability = async (req, res) => {
    try {
        const { is_available = 'true', page = 1, limit = 20 } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        const filter = {
            provider_id: req.user.userId,
            is_available: is_available === 'true'
        };

        const [menuItems, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: {
                menuItems,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });

    } catch (error) {
        console.error('Get food items by availability error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items by availability',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Get provider's menu statistics
 */
export const getMenuStats = async (req, res) => {
    try {
        const providerId = req.user.userId;

        // Get basic stats
        const totalItems = await FoodItem.countDocuments({ provider_id: providerId });
        const availableItems = await FoodItem.countDocuments({
            provider_id: providerId,
            is_available: true
        });

        // Get category breakdown
        const categoryBreakdown = await FoodItem.aggregate([
            { $match: { provider_id: providerId } },
            {
                $group: {
                    _id: '$category',
                    count: { $sum: 1 },
                    averagePrice: { $avg: '$price' },
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get price statistics
        const priceStats = await FoodItem.aggregate([
            { $match: { provider_id: providerId } },
            {
                $group: {
                    _id: null,
                    averagePrice: { $avg: '$price' },
                    minPrice: { $min: '$price' },
                    maxPrice: { $max: '$price' },
                    totalValue: { $sum: '$price' }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalItems,
                    availableItems,
                    unavailableItems: totalItems - availableItems,
                    categoriesCount: categoryBreakdown.length
                },
                categoryBreakdown,
                priceStats: priceStats[0] || {
                    averagePrice: 0,
                    minPrice: 0,
                    maxPrice: 0,
                    totalValue: 0
                }
            }
        });

    } catch (error) {
        console.error('Get menu stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching menu statistics',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Stats failed'
        });
    }
};

/**
 * Get food items by category (Food Provider only)
 */
export const getFoodItemsByCategory = async (req, res) => {
    try {
        const { category, page = 1, limit = 20 } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        if (!category) {
            return res.status(400).json({
                success: false,
                message: 'Category parameter is required'
            });
        }

        const filter = {
            provider_id: req.user.userId,
            category: new RegExp(category, 'i')
        };

        const [menuItems, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            count: menuItems.length,
            data: {
                menuItems,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });

    } catch (error) {
        console.error('Get food items by category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items by category',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};
