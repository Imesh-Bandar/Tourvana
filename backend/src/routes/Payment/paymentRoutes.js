import express from "express";
import {
  createPaymentIntent,
  confirmPayment,
  processRefund,
  getPaymentHistory,
  getPaymentDetails
} from "../../controller/Payment/paymentController.js";
import { verifyToken } from "../../middleware/Auth/Verfiytoken.js";

const router = express.Router();

// Create payment intent
router.post("/create-intent", verifyToken, createPaymentIntent);

// Confirm payment
router.post("/confirm", verifyToken, confirmPayment);

// Process refund
router.post("/refund", verifyToken, processRefund);

// Get payment history
router.get("/history", verifyToken, getPaymentHistory);

// Get payment details
router.get("/:payment_id", verifyToken, getPaymentDetails);

export default router;