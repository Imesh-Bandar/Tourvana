import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  universalSearch,
  searchFoodItems,
  searchByDateTime,
  getSearchSuggestions
} from '../../controller/Food/foodSearch.controller.js';

const router = express.Router();

// Public search endpoints (no authentication required)
router.get('/universal', universalSearch);
router.get('/items', searchFoodItems);
router.get('/by-datetime', searchByDateTime);
router.get('/suggestions', getSearchSuggestions);

export default router;