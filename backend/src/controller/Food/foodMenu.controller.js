import FoodMenu from "../../models/Food/FoodMenu.Model.js";

/**
 * Get all food items for authenticated food provider
 */
export const getAllFoodItems = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: user not found in request"
            });
        }
        const providerId = req.user._id; // from verifyToken middleware
        console.log(providerId);
        const foodItems = await FoodMenu.find({ provider_id: providerId });
        console.log(foodItems);

        return res.status(200).json({
            success: true,
            count: foodItems.length,
            data: foodItems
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

        const [items, totalCount] = await Promise.all([
            FoodMenu.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodMenu.countDocuments(filter)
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
        const providerId = req.user._id;

        // Validate required fields
        const {
            name,
            description,
            price,
            category,
            image_url
        } = req.body;

        if (!name || !description || !price || !category) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields"
            });
        }

        const newFoodItem = new FoodMenu({
            provider_id: providerId,
            name: name.trim(),
            description: description.trim(),
            price: parseFloat(price),
            category: category.trim(),
            image_url: image_url || '',
            is_available: req.body.is_available !== undefined ? req.body.is_available : true,
            ingredients: Array.isArray(req.body.ingredients) ? req.body.ingredients : [],
            dietary_info: Array.isArray(req.body.allergens) ? req.body.allergens : [],
            preparation_time: parseInt(req.body.preparation_time) || 0,
            special_instructions: req.body.special_instructions || ''
        });

        await newFoodItem.save();

        return res.status(201).json({
            success: true,
            message: "Food item created successfully",
            data: newFoodItem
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
        const provider_id = req.user._id;

        const updatedFoodItem = await FoodMenu.findOneAndUpdate(
            { _id: req.params.id, provider_id: provider_id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedFoodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food item updated successfully",
            data: updatedFoodItem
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
        const provider_id = req.user._id;

        const deletedFoodItem = await FoodMenu.findOneAndDelete({
            _id: req.params.id,
            provider_id: provider_id
        });

        if (!deletedFoodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or unauthorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food item deleted successfully"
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
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: user not found in request"
            });
        }
        const providerId = req.user._id;
        const foodItem = await FoodMenu.findOne({
            _id: req.params.id,
            provider_id: providerId
        });

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or unauthorized"
            });
        }

        return res.status(200).json({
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
            provider_id: req.user._id,
            category: new RegExp(category, 'i')
        };

        const items = await FoodMenu.find(filter)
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

        const foodItem = await FoodMenu.findOne({
            _id: id,
            provider_id: req.user._id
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
            FoodMenu.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodMenu.countDocuments(filter)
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
            FoodMenu.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodMenu.countDocuments(filter)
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

        const menuItem = await FoodMenu.findOne({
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
            FoodMenu.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodMenu.countDocuments(filter)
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
        const providerId = req.user._id;

        const categoryCounts = await FoodMenu.aggregate([
            { $match: { provider_id: providerId } },
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        const formattedResult = categoryCounts.reduce((acc, cat) => {
            acc[cat._id] = cat.count;
            return acc;
        }, {});

        const totalItems = await FoodMenu.countDocuments({ provider_id: providerId });
        formattedResult.total = totalItems;

        return res.status(200).json({
            success: true,
            data: formattedResult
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
            provider_id: req.user._id,
            is_available: is_available === 'true'
        };

        const [menuItems, totalCount] = await Promise.all([
            FoodMenu.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodMenu.countDocuments(filter)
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
        const providerId = req.user._id;

        // Get basic stats
        const totalItems = await FoodMenu.countDocuments({ provider_id: providerId });
        const availableItems = await FoodMenu.countDocuments({
            provider_id: providerId,
            is_available: true
        });

        // Get category breakdown
        const categoryBreakdown = await FoodMenu.aggregate([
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
        const priceStats = await FoodMenu.aggregate([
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
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized: user not found in request"
            });
        }

        const provider_id = req.user._id;
        const { category } = req.query;

        // Build filter
        let filter = { provider_id: provider_id };
        if (category) {
            filter.category = { $regex: new RegExp(category, "i") };
        }

        const foodItems = await FoodMenu.find(filter);

        return res.status(200).json({
            success: true,
            message: "Food items fetched successfully",
            count: foodItems.length,
            data: foodItems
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