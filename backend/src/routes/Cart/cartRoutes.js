import express from 'express';
import { verifyToken, isTourist } from '../../middleware/auth.js';
import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartCount
} from '../../controller/Cart/cartController.js';

const router = express.Router();

// Apply auth middleware to all cart routes
router.use(verifyToken);
router.use(isTourist); // Only tourists can access cart functionality

// Cart routes
router.get('/', getCart);
router.post('/add', addToCart);
router.put('/update', updateCartItem);
router.delete('/remove/:itemType/:itemId', removeFromCart);
router.delete('/clear', clearCart);
router.get('/count', getCartCount);

export default router;
 
