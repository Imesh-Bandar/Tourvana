import FoodItem from '../../models/Food/FoodMenu.Model.js';
import FoodPackage from '../../models/Food/FoodPackage.model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Get all public food packages
 */
export const getAllPublicFoodPackages = async (req, res) => {
    try {
        const { page = 1, limit = 20, provider_id, is_available = true } = req.query;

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

        // Get food packages
        const [packages, totalCount] = await Promise.all([
            FoodPackage.find(filter)
                .populate('provider_id', 'name email profile_picture average_rating')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodPackage.countDocuments(filter)
        ]);

        // Check for data in Food Packages model
        console.log(`Found ${packages.length} food packages`);

        // If no packages in FoodPackage model, try to fetch from FoodItem model as fallback
        let finalPackages = packages;
        if (packages.length === 0) {
            try {
                // Fallback: get featured items as packages
                const featuredItems = await FoodItem.find({
                    is_available: true,
                    is_featured: true
                })
                    .populate('provider_id', 'name email profile_picture average_rating')
                    .limit(10);

                if (featuredItems.length > 0) {
                    console.log(`Using ${featuredItems.length} featured food items as packages`);

                    // Transform food items to package format
                    finalPackages = featuredItems.map(item => ({
                        _id: item._id,
                        provider_id: item.provider_id,
                        name: item.name,
                        description: item.description || "Special featured food item",
                        price: item.price,
                        image_url: item.image_url,
                        category: item.category,
                        is_available: item.is_available,
                        is_featured: true,
                        serves: item.serves || 1,
                        items: [{ item_id: item._id, quantity: 1 }],
                        items_count: 1,
                        service_type: 'food_package',
                        createdAt: item.createdAt,
                        updatedAt: item.updatedAt
                    }));
                }
            } catch (error) {
                console.error('Error fetching featured food items as fallback:', error);
            }
        }

        res.status(200).json({
            success: true,
            data: {
                packages: finalPackages,
                pagination: {
                    current_page: pageNum,
                    total_pages: Math.ceil(totalCount / pageSize),
                    total_items: totalCount,
                    items_per_page: pageSize
                }
            }
        });
    } catch (error) {
        console.error('Get all public food packages error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food packages',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get food package by ID
 */
export const getFoodPackageById = async (req, res) => {
    try {
        const { id } = req.params;

        // Find package and populate provider and items
        const foodPackage = await FoodPackage.findOne({
            _id: id
        })
            .populate('provider_id', 'name email profile_picture average_rating')
            .populate({
                path: 'items.item_id',
                model: 'FoodItem',
                select: 'name description price image_url'
            });

        if (!foodPackage) {
            return res.status(404).json({
                success: false,
                message: 'Food package not found or not available'
            });
        }

        // Transform the response to make it more user-friendly
        const formattedPackage = {
            ...foodPackage.toObject(),
            items: foodPackage.items.map(item => ({
                id: item.item_id?._id || item.item_id,
                name: item.item_id?.name || 'Unknown item',
                description: item.item_id?.description || '',
                price: item.item_id?.price || 0,
                image_url: item.item_id?.image_url || '',
                quantity: item.quantity || 1
            }))
        };

        res.status(200).json({
            success: true,
            data: formattedPackage
        });
    } catch (error) {
        console.error('Get food package by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food package',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get food packages by provider
 */
export const getFoodPackagesByProvider = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { page = 1, limit = 20 } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        const [packages, totalCount] = await Promise.all([
            FoodPackage.find({
                provider_id: providerId,
                is_available: true
            })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodPackage.countDocuments({
                provider_id: providerId,
                is_available: true
            })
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
        console.error('Get food packages by provider error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food packages',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get all public food items
 */
export const getAllPublicFoodItems = async (req, res) => {
    try {
        const { page = 1, limit = 20, category, provider_id, is_available = true } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = { is_available: true };

        if (category && category !== 'all') {
            filter.category = category;
        }

        if (provider_id) {
            filter.provider_id = provider_id;
        }

        const [items, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .populate('provider_id', 'name email profile_picture average_rating')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: {
                menuItems: items,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });
    } catch (error) {
        console.error('Get all public food items error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get food item by ID
 */
export const getFoodItemById = async (req, res) => {
    try {
        const { id } = req.params;

        const foodItem = await FoodItem.findOne({
            _id: id,
            is_available: true
        }).populate('provider_id', 'name email profile_picture average_rating');

        if (!foodItem) {
            return res.status(404).json({
                success: false,
                message: 'Food item not found or not available'
            });
        }

        res.status(200).json({
            success: true,
            data: foodItem
        });
    } catch (error) {
        console.error('Get food item by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food item',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Get food items by provider
 */
export const getFoodItemsByProvider = async (req, res) => {
    try {
        const { providerId } = req.params;
        const { page = 1, limit = 20, category } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = {
            provider_id: providerId,
            is_available: true
        };

        if (category && category !== 'all') {
            filter.category = category;
        }

        const [items, totalCount] = await Promise.all([
            FoodItem.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: {
                menuItems: items,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });
    } catch (error) {
        console.error('Get food items by provider error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food items',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Search food items
 */
export const searchFoodItems = async (req, res) => {
    try {
        const {
            search = '',
            category,
            price_min,
            price_max,
            provider_id,
            page = 1,
            limit = 20
        } = req.query;

        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        // Build filter
        const filter = { is_available: true };

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (category && category !== 'all') {
            filter.category = category;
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
                .populate('provider_id', 'name email profile_picture average_rating')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodItem.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: {
                menuItems: items,
                pagination: {
                    currentPage: pageNum,
                    totalPages: Math.ceil(totalCount / pageSize),
                    totalCount,
                    pageSize
                }
            }
        });
    } catch (error) {
        console.error('Search food items error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching food items',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};
