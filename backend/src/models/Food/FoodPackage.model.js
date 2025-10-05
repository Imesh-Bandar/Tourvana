import mongoose from "mongoose";

const foodPackageSchema = new mongoose.Schema(
    {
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
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        category: {
            type: String,
            trim: true
        },
        image_url: {
            type: String
        },
        items: [{
            item_id: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'FoodItem'
            },
            quantity: {
                type: Number,
                default: 1
            }
        }],
        serves: {
            type: Number,
            default: 1
        },
        preparation_time: {
            type: String
        },
        dietary_info: [{
            type: String
        }],
        is_available: {
            type: Boolean,
            default: true
        },
        is_featured: {
            type: Boolean,
            default: false
        },
        created_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    },
    { timestamps: true }
);

// Virtual field for items count
foodPackageSchema.virtual('items_count').get(function () {
    return this.items ? this.items.length : 0;
});

// Set up virtuals to be included in JSON
foodPackageSchema.set('toJSON', { virtuals: true });
foodPackageSchema.set('toObject', { virtuals: true });

// Check if the model exists before creating a new one
const FoodPackage = mongoose.models.FoodPackage || mongoose.model('FoodPackage', foodPackageSchema);

export default FoodPackage;
