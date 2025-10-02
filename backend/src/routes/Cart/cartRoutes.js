import express from 'express';
import { verifyToken, isTourist } from '../../middleware/auth.js';
import {
    addToCart,
    getCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartCount
} from '../../controller/Cart/cartController.js';

const router = express.Router();

// Public cart count endpoint - only requires authentication, no role restriction
router.get('/count', verifyToken, getCartCount);

// All other cart operations restricted to tourists
router.post('/', verifyToken, isTourist, addToCart);
router.get('/', verifyToken, isTourist, getCart);
router.put('/item/:itemId', verifyToken, isTourist, updateCartItem);
router.delete('/item/:itemId', verifyToken, isTourist, removeFromCart);
router.delete('/', verifyToken, isTourist, clearCart);

export default router;

 

