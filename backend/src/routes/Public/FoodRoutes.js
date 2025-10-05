import express from 'express';
import {
    getAllPublicFoodItems,
    getFoodItemById,
    getFoodItemsByProvider,
    searchFoodItems,
    getAllPublicFoodPackages,
    getFoodPackageById,
    getFoodPackagesByProvider
} from '../../controller/Public/publicFoodController.js';

const router = express.Router();

// Menu Items - Public endpoints
router.get('/menu-items', getAllPublicFoodItems);
router.get('/menu-items/:id', getFoodItemById);
router.get('/menu-items/provider/:providerId', getFoodItemsByProvider);
router.get('/menu-items/search', searchFoodItems);

// Food Packages - Public endpoints
router.get('/packages', getAllPublicFoodPackages);
router.get('/packages/provider/:providerId', getFoodPackagesByProvider);
router.get('/packages/:id', getFoodPackageById);

export default router;





