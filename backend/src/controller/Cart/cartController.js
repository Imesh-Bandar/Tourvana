import Cart from '../../models/Cart/Cart.model.js';
import FoodItem from '../../models/Food/FoodMenu.Model.js';
import MealPackage from '../../models/Food/FoodPackages.Model.js';
import User from '../../models/Auth/User.Model.js';

/**
 * Get user's cart
 */
export const getCart = async (req, res) => {
    try {
        const touristId = req.user.userId;

        let cart = await Cart.findOne({ tourist_id: touristId })
            .populate({
                path: 'items.provider_id',
                select: 'name email contact_number roles'
            });

        if (!cart) {
            cart = new Cart({ tourist_id: touristId, items: [] });
            await cart.save();
        }

        // Populate item details
        const populatedItems = await Promise.all(
            cart.items.map(async (item) => {
                let itemDetails = null;

                if (item.item_type === 'food_item') {
                    itemDetails = await FoodItem.findById(item.item_id).select('name price image_url is_available description category');
                } else if (item.item_type === 'package') {
                    itemDetails = await MealPackage.findById(item.item_id).select('display_name total_price discounted_price image_url is_available package_type');
                }

                return {
                    ...item.toObject(),
                    item_details: itemDetails
                };
            })
        );

        res.status(200).json({
            success: true,
            data: {
                ...cart.toObject(),
                items: populatedItems
            }
        });

    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching cart',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
        });
    }
};

/**
 * Add item to cart
 */
export const addToCart = async (req, res) => {
    try {
        const touristId = req.user.userId;
        const {
            item_type,
            item_id,
            quantity = 1,
            special_instructions = ''
        } = req.body;

        // Validate item type
        if (!['food_item', 'package'].includes(item_type)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid item type'
            });
        }

        // Fetch item details
        let item = null;
        let itemModel = '';

        if (item_type === 'food_item') {
            item = await FoodItem.findById(item_id);
            itemModel = 'FoodItem';
        } else if (item_type === 'package') {
            item = await MealPackage.findById(item_id);
            itemModel = 'MealPackage';
        }

        if (!item) {
            return res.status(404).json({
                success: false,
                message: 'Item not found'
            });
        }

        if (!item.is_available) {
            return res.status(400).json({
                success: false,
                message: 'Item is not available'
            });
        }

        // Find or create cart
        let cart = await Cart.findOne({ tourist_id: touristId });

        if (!cart) {
            cart = new Cart({ tourist_id: touristId, items: [] });
        }

        // Prepare item data
        const itemData = {
            item_type,
            item_id,
            item_model: itemModel,
            name: item.name || item.display_name,
            price: parseFloat(item.discounted_price?.$numberDecimal || item.price || item.total_price?.$numberDecimal || 0),
            quantity: parseInt(quantity),
            provider_id: item.provider_id,
            image_url: item.image_url || '',
            special_instructions
        };

        // Add item to cart
        await cart.addItem(itemData);

        // Return updated cart
        const updatedCart = await Cart.findOne({ tourist_id: touristId })
            .populate({
                path: 'items.provider_id',
                select: 'name email contact_number roles'
            });

        res.status(200).json({
            success: true,
            message: 'Item added to cart successfully',
            data: updatedCart
        });

    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding item to cart',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Add failed'
        });
    }
};

/**
 * Update item quantity in cart
 */
export const updateCartItem = async (req, res) => {
    try {
        const touristId = req.user.userId;
        const { item_id, item_type, quantity } = req.body;

        const cart = await Cart.findOne({ tourist_id: touristId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.updateItemQuantity(item_id, item_type, parseInt(quantity));

        // Return updated cart
        const updatedCart = await Cart.findOne({ tourist_id: touristId })
            .populate({
                path: 'items.provider_id',
                select: 'name email contact_number roles'
            });

        res.status(200).json({
            success: true,
            message: 'Cart updated successfully',
            data: updatedCart
        });

    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating cart',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
        });
    }
};

/**
 * Remove item from cart
 */
export const removeFromCart = async (req, res) => {
    try {
        const touristId = req.user.userId;
        const { item_id, item_type } = req.params;

        const cart = await Cart.findOne({ tourist_id: touristId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.removeItem(item_id, item_type);

        // Return updated cart
        const updatedCart = await Cart.findOne({ tourist_id: touristId })
            .populate({
                path: 'items.provider_id',
                select: 'name email contact_number roles'
            });

        res.status(200).json({
            success: true,
            message: 'Item removed from cart',
            data: updatedCart
        });

    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Error removing item from cart',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Remove failed'
        });
    }
};

/**
 * Clear entire cart
 */
export const clearCart = async (req, res) => {
    try {
        const touristId = req.user.userId;

        const cart = await Cart.findOne({ tourist_id: touristId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: 'Cart not found'
            });
        }

        await cart.clearCart();

        res.status(200).json({
            success: true,
            message: 'Cart cleared successfully',
            data: cart
        });

    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Error clearing cart',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Clear failed'
        });
    }
};

/**
 * Get the number of items in a user's cart
 * This endpoint is accessible to all authenticated users
 */
export const getCartCount = async (req, res) => {
    try {
        const userId = req.user.id;

        // For non-tourist users, just return 0 as the count
        if (req.user.primary_role !== 'tourist') {
            return res.status(200).json({
                success: true,
                data: { count: 0 }
            });
        }

        // Import Cart model dynamically to avoid circular dependencies
        const { default: Cart } = await import('../../models/Cart/Cart.model.js');

        // For tourist users, get the actual count from the database
        const cart = await Cart.findOne({ user_id: userId });

        if (!cart) {
            return res.status(200).json({
                success: true,
                data: { count: 0 }
            });
        }

        // Count total items
        const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);

        res.status(200).json({
            success: true,
            data: { count: itemCount }
        });

    } catch (error) {
        console.error("Error getting cart count:", error);
        // Even on error, return a consistent response format
        res.status(500).json({
            success: false,
            message: "Failed to get cart count",
            error: error.message,
            data: { count: 0 } // Always include count even on error
        });
    }
};

export default {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartCount
};
