import express from "express";
import {
  updateProviderLocation,
  getProviderLocation,
  updateServiceRadius
} from "../../controller/Provider/locationController.js";
import { verifyToken } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Update provider location
router.put("/location", verifyToken, updateProviderLocation);

// Get provider location
router.get("/location", verifyToken, getProviderLocation);

// Update service radius
router.put("/service-radius", verifyToken, updateServiceRadius);

export default router;