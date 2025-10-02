import express from 'express';
import {
    getAllFoodItemsForTourists,
    getFoodItemByIdForTourists,
    getFoodItemsByCategoryForTourists,
    getFoodItemsByProviderForTourists,
    searchFoodItemsForTourists
} from '../../controller/Food/foodMenu.controller.js';

import {
    getAllPackagesForPublic,
    getPackageByIdForPublic,
    getPackagesByCategoryForPublic,
    getPackagesByProviderForPublic
} from '../../controller/Food/foodPackages.controller.js';

const router = express.Router();

// Food items public routes - no authentication required
router.get('/menu-items', getAllFoodItemsForTourists);
router.get('/menu-items/:id', getFoodItemByIdForTourists);
router.get('/menu-items/category/:category', getFoodItemsByCategoryForTourists);
router.get('/menu-items/provider/:providerId', getFoodItemsByProviderForTourists);
router.get('/menu-items/search', searchFoodItemsForTourists);

// Food packages public routes - no authentication required
router.get('/packages', getAllPackagesForPublic);
router.get('/packages/:id', getPackageByIdForPublic);
router.get('/packages/category/:category', getPackagesByCategoryForPublic);
router.get('/packages/provider/:providerId', getPackagesByProviderForPublic);

export default router;

