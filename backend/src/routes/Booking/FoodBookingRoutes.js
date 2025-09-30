import express from 'express';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import {
  createFoodOrder,
  createPackageBooking,
  getTouristFoodOrders,
  getProviderFoodOrders,
  updateFoodOrderStatus,
  cancelFoodOrder,
  getFoodOrderDetails
} from '../../controller/booking/FoodBookingController.js';

const router = express.Router();

// Create food order (Tourist only)
router.post('/create', verifyToken, createFoodOrder);

// Create food package booking (Tourist only)
router.post('/package', verifyToken, createPackageBooking);

// Get tourist's food orders
router.get('/tourist', verifyToken, getTouristFoodOrders);

// Get provider's food orders
router.get('/provider', verifyToken, getProviderFoodOrders);

// Get food order details
router.get('/:orderId', verifyToken, getFoodOrderDetails);

// Update food order status (Provider only)
router.put('/:orderId/status', verifyToken, updateFoodOrderStatus);

// Cancel food order
router.put('/:orderId/cancel', verifyToken, cancelFoodOrder);

export default router;