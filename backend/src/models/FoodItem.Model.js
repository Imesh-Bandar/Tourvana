import mongoose from 'mongoose';

const foodItemSchema = new mongoose.Schema({
    provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['appetizer', 'main_course', 'dessert', 'beverage', 'snack']
    },
    image_url: {
        type: String,
        trim: true
    },
    is_available: {
        type: Boolean,
        default: true
    },
    ingredients: [{
        type: String,
        trim: true
    }],
    dietary_info: [{
        type: String,
        enum: ['vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'nut_free', 'halal', 'kosher']
    }],
    preparation_time: {
        type: Number, // in minutes
        min: 0
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
});

// Update the updated_at field before saving
foodItemSchema.pre('save', function (next) {
    this.updated_at = Date.now();
    next();
});

// Index for efficient queries
foodItemSchema.index({ provider_id: 1, is_available: 1 });
foodItemSchema.index({ category: 1, is_available: 1 });

const FoodItem = mongoose.model('FoodItem', foodItemSchema);

export default FoodItem;
