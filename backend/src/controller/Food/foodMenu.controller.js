import FoodMenu from "../../models/Food/FoodMenu.Model.js";

/**
 * Get all food items for a provider
 * Only returns items owned by the logged-in provider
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
        console.error("Error fetching food items:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food items",
            error: error.message
        });
    }
};



/**
 * Get a single food item by ID (only if it belongs to the provider)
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
        console.error("Error fetching food item:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food item",
            error: error.message
        });
    }
};

/**
 * Get all food items for a provider with optional category filter
 * Supports search for Breakfast, Lunch, Dinner (case-insensitive, partial match)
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
        const { category } = req.query; // e.g., Breakfast, Lunch, Dinner

        // Build filter
        let filter = { provider_id: provider_id };
        if (category) {
            filter.category = { $regex: new RegExp(category, "i") };
            // "i" makes it case-insensitive
        }

        const foodItems = await FoodMenu.find(filter);

        return res.status(200).json({
            success: true,
            message: "Food items fetched successfully",
            count: foodItems.length,
            data: foodItems
        });
    } catch (error) {
        console.error("Error fetching food items:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food items",
            error: error.message
        });
    }
};

/**
 * Create a new food item
 */
export const createFoodItem = async (req, res) => {
    try {
        const providerId = req.user._id;

        const newFoodItem = new FoodMenu({
            provider_id: providerId,
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: req.body.category,
            image_url: req.body.image_url,
            is_available: req.body.is_available || true,
            ingredients: req.body.ingredients || [],
            dietary_info: req.body.dietary_info || []
        });

        await newFoodItem.save();

        return res.status(201).json({
            success: true,
            message: "Food item created successfully",
            data: newFoodItem
        });
    } catch (error) {
        console.error("Error creating food item:", error);
        return res.status(400).json({
            success: false,
            message: "Failed to create food item",
            error: error.message
        });
    }
};

/**
 * Update a food item by ID (only if it belongs to the provider)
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
        console.error("Error updating food item:", error);
        return res.status(400).json({
            success: false,
            message: "Failed to update food item",
            error: error.message
        });
    }
};

/**
 * Delete a food item by ID (only if it belongs to the provider)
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
        console.error("Error deleting food item:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete food item",
            error: error.message
        });
    }
};

/**
 * Get count of food items by category for a provider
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
        console.error("Error fetching food category counts:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch food category counts",
            error: error.message
        });
    }
};

/**
 * Get all available food items for tourists (no authentication required)
 * Only returns items that are marked as available
 */
export const getAllFoodItemsForTourists = async (req, res) => {
    try {
        const foodItems = await FoodMenu.find({ is_available: true })
            .populate('provider_id', 'business_name location contact_info')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: foodItems.length,
            data: foodItems
        });
    } catch (error) {
        console.error("Error fetching food items for tourists:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food items",
            error: error.message
        });
    }
};

/**
 * Get food items by category for tourists
 */
export const getFoodItemsByCategoryForTourists = async (req, res) => {
    try {
        const { category } = req.query;

        let filter = { is_available: true };
        if (category) {
            filter.category = { $regex: new RegExp(category, "i") };
        }

        const foodItems = await FoodMenu.find(filter)
            .populate('provider_id', 'business_name location contact_info')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Food items fetched successfully",
            count: foodItems.length,
            data: foodItems
        });
    } catch (error) {
        console.error("Error fetching food items by category for tourists:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food items",
            error: error.message
        });
    }
};

/**
 * Get a single food item by ID for tourists
 */
export const getFoodItemByIdForTourists = async (req, res) => {
    try {
        const foodItem = await FoodMenu.findOne({
            _id: req.params.id,
            is_available: true
        }).populate('provider_id', 'business_name location contact_info');

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: "Food item not found or not available"
            });
        }

        return res.status(200).json({
            success: true,
            data: foodItem
        });
    } catch (error) {
        console.error("Error fetching food item for tourist:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching food item",
            error: error.message
        });
    }
};

/**
 * Search food items for tourists
 */
export const searchFoodItemsForTourists = async (req, res) => {
    try {
        const { search, category, location } = req.query;

        let filter = { is_available: true };

        // Add search functionality
        if (search) {
            filter.$or = [
                { name: { $regex: new RegExp(search, "i") } },
                { description: { $regex: new RegExp(search, "i") } },
                { ingredients: { $in: [new RegExp(search, "i")] } }
            ];
        }

        if (category) {
            filter.category = { $regex: new RegExp(category, "i") };
        }

        const foodItems = await FoodMenu.find(filter)
            .populate('provider_id', 'business_name location contact_info')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Food items search completed",
            count: foodItems.length,
            data: foodItems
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
 * Get food items by provider for tourists
 */
export const getFoodItemsByProviderForTourists = async (req, res) => {
    try {
        const { providerId } = req.params;

        const foodItems = await FoodMenu.find({
            provider_id: providerId,
            is_available: true
        }).populate('provider_id', 'business_name location contact_info');

        return res.status(200).json({
            success: true,
            message: "Provider food items fetched successfully",
            count: foodItems.length,
            data: foodItems
        });
    } catch (error) {
        console.error("Error fetching provider food items for tourists:", error);
        return res.status(500).json({
            success: false,
            message: "Server error while fetching provider food items",
            error: error.message
        });
    }
};




