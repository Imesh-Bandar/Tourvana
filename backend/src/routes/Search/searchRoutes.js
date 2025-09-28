import express from "express";
import {
  searchFoodProvidersByLocation,
  searchFoodItemsByLocation,
  getNearbyProvidersWithMenu
} from "../../controller/Search/locationSearchController.js";
import {
  universalSearch,
  getSearchSuggestions
} from "../../controller/Search/universalSearchController.js";
import { verifyToken } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Location-based search routes
router.get("/food-providers/location", verifyToken, searchFoodProvidersByLocation);
router.get("/food-items/location", verifyToken, searchFoodItemsByLocation);
router.get("/nearby-providers", verifyToken, getNearbyProvidersWithMenu);

// Universal search routes
router.get("/universal", verifyToken, universalSearch);
router.get("/suggestions", verifyToken, getSearchSuggestions);

export default router;