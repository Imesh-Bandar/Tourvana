import express from 'express';
import {
  generateTourGuideReport,
  generateEventManagerReport,
  generateFoodProviderReport,
  generateHotelManagerReport,
  exportEventTicketOrders
} from '../../controller/reports/reportGeneratorController.js';
import { protect } from '../../middleware/Auth/Verfiytoken.js';
import { authorizeRoles } from '../../middleware/auth.js';

const router = express.Router();

// Tour Guide Reports
router.get(
  '/tour-guide/bookings',
  protect,
  authorizeRoles('tour_guide'),
  generateTourGuideReport
);

// Event Manager Reports
router.get(
  '/event-manager/bookings',
  protect,
  authorizeRoles('event_manager'),
  generateEventManagerReport
);

router.get(
  '/event-manager/event/:event_id/tickets',
  protect,
  authorizeRoles('event_manager'),
  exportEventTicketOrders
);

// Food Provider Reports
router.get(
  '/food-provider/income',
  protect,
  authorizeRoles('food_provider'),
  generateFoodProviderReport
);

// Hotel Manager Reports
router.get(
  '/hotel-manager/income',
  protect,
  authorizeRoles('hotel_manager'),
  generateHotelManagerReport
);

export default router;
