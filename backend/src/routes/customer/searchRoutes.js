import express from 'express';
import { verifyToken, isCustomer, validateLocation, validateDateRange } from '../../middleware/Auth/Verfiytoken.js';
import {
    searchTourGuides,
    searchFoodProviders,
    searchEvents,
    searchHotels,
    getProviderDetails
} from '../../controllers/customer/searchController.js';

const router = express.Router();

// Search tour guides with location and date filters
router.get('/tour-guides',
    verifyToken,
    isCustomer,
    validateLocation,
    validateDateRange,
    searchTourGuides
);

// Search food providers with location filters
router.get('/food-providers',
    verifyToken,
    isCustomer,
    validateLocation,
    searchFoodProviders
);

// Search events with location and date filters
router.get('/events',
    verifyToken,
    isCustomer,
    validateLocation,
    validateDateRange,
    searchEvents
);

// Search hotels with location and date filters
router.get('/hotels',
    verifyToken,
    isCustomer,
    validateLocation,
    validateDateRange,
    searchHotels
);

// Get detailed information about a specific provider
router.get('/provider/:providerId',
    verifyToken,
    isCustomer,
    getProviderDetails
);

export default router;
