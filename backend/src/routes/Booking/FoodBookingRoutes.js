import express from 'express';
import { createFoodBooking, stripeWebhook, getBookingsForProvider } from '../../controller/booking/foodBookingController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

router.post('/', verifyToken, createFoodBooking);
router.post('/stripe/webhook', stripeWebhook);
router.get('/provider/:provider_id', verifyToken, getBookingsForProvider);

export default router;