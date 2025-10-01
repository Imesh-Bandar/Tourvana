import express from 'express';
import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartCount
} from '../../controller/Cart/cartController.js';
import { verifyToken, isTourist } from '../../middleware/auth.js';

const router = express.Router();

// All cart routes require authentication and tourist role
router.use(verifyToken, isTourist);

// Get cart
router.get('/', getCart);

// Get cart item count
router.get('/count', getCartCount);

// Add item to cart
router.post('/add', addToCart);

// Update cart item quantity
router.put('/update', updateCartItem);

// Remove item from cart
router.delete('/remove/:item_type/:item_id', removeFromCart);

// Clear entire cart
router.delete('/clear', clearCart);

export default router;
