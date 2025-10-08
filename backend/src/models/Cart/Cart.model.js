import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
    item_type: {
        type: String,
        enum: ['food_item', 'package'],
        required: true
    },
    item_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'items.item_model'
    },
    item_model: {
        type: String,
        required: true,
        enum: ['FoodItem', 'MealPackage']
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    image_url: {
        type: String,
        default: ''
    },
    special_instructions: {
        type: String,
        default: ''
    }
}, {
    _id: true
});

const cartSchema = new mongoose.Schema({
    tourist_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    items: [cartItemSchema],
    total_items: {
        type: Number,
        default: 0
    },
    subtotal: {
        type: Number,
        default: 0
    },
    last_updated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Update totals before saving
cartSchema.pre('save', function (next) {
    this.total_items = this.items.reduce((total, item) => total + item.quantity, 0);
    this.subtotal = this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    this.last_updated = new Date();
    next();
});

// Instance methods
cartSchema.methods.addItem = function (itemData) {
    const existingItemIndex = this.items.findIndex(
        item => item.item_id.toString() === itemData.item_id.toString() &&
            item.item_type === itemData.item_type
    );

    if (existingItemIndex > -1) {
        this.items[existingItemIndex].quantity += itemData.quantity || 1;
    } else {
        this.items.push(itemData);
    }

    return this.save();
};

cartSchema.methods.removeItem = function (itemId) {
    try {
        // Validate input
        if (!itemId) {
            throw new Error('Item ID is required');
        }

        // Try to convert string ID to ObjectId if needed
        const itemIdObj = typeof itemId === 'string'
            ? mongoose.Types.ObjectId.createFromHexString(itemId)
            : itemId;

        if (!mongoose.Types.ObjectId.isValid(itemIdObj)) {
            throw new Error('Invalid item ID format');
        }

        const initialLength = this.items.length;

        // Find and remove the item
        const itemIndex = this.items.findIndex(item =>
            item && item.item_id && item.item_id.equals(itemIdObj)
        );

        if (itemIndex === -1) {
            throw new Error('Item not found in cart');
        }

        // Remove the item using splice
        this.items.splice(itemIndex, 1);

        // Save the changes
        return this.save();
    } catch (error) {
        console.error('Error in removeItem:', error);
        throw new Error(error.message || 'Error removing item from cart');
    }
};

cartSchema.methods.updateItemQuantity = function (itemId, itemType, quantity) {
    const itemIndex = this.items.findIndex(
        item => item.item_id.toString() === itemId.toString() && item.item_type === itemType
    );

    if (itemIndex > -1) {
        if (quantity <= 0) {
            this.items.splice(itemIndex, 1);
        } else {
            this.items[itemIndex].quantity = quantity;
        }
    }

    return this.save();
};

cartSchema.methods.clearCart = function () {
    this.items = [];
    return this.save();
};

export default mongoose.model('Cart', cartSchema);
