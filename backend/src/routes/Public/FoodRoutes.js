import express from 'express';
import {
    getAllFoodItemsForTourists,
    getFoodItemsByCategoryForTourists,
    getFoodItemsByProviderForTourists,
    getFoodItemByIdForTourists,
    searchFoodItemsForTourists
} from '../../controller/Food/foodMenu.controller.js';

const router = express.Router();

// Public food menu routes
router.get('/menu/all', getAllFoodItemsForTourists);
router.get('/menu/category', getFoodItemsByCategoryForTourists);
router.get('/menu/provider/:providerId', getFoodItemsByProviderForTourists);
router.get('/menu/item/:id', getFoodItemByIdForTourists);
router.get('/menu/search', searchFoodItemsForTourists);

// Food packages routes
router.get('/packages', async (req, res) => {
    try {
        // Import FoodPackage model
        const { default: FoodPackage } = await import('../../models/Food/FoodPackages.Model.js');

        const { page = 1, limit = 12, provider_id, category } = req.query;
        const pageNum = parseInt(page);
        const pageSize = Math.min(parseInt(limit), 50);
        const skip = (pageNum - 1) * pageSize;

        const filter = { is_available: true };
        if (provider_id) filter.provider_id = provider_id;
        if (category) filter.category = new RegExp(category, 'i');

        const [packages, totalCount] = await Promise.all([
            FoodPackage.find(filter)
                .populate('provider_id', 'name email contact_number roles')
                .populate('food_items.item_id', 'name price image_url')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageSize),
            FoodPackage.countDocuments(filter)
        ]);

        res.json({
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
        console.error('Error fetching food packages:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food packages',
            error: error.message
        });
    }
});

// Get food package by ID
router.get('/packages/:id', async (req, res) => {
    try {
        const { default: FoodPackage } = await import('../../models/Food/FoodPackages.Model.js');

        const foodPackage = await FoodPackage.findOne({
            _id: req.params.id,
            is_available: true
        })
            .populate('provider_id', 'name email contact_number roles')
            .populate('food_items.item_id', 'name price image_url description');

        if (!foodPackage) {
            return res.status(404).json({
                success: false,
                message: 'Food package not found'
            });
        }

        res.json({
            success: true,
            data: { package: foodPackage }
        });
    } catch (error) {
        console.error('Error fetching food package:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching food package',
            error: error.message
        });
    }
});

export default router;
 
