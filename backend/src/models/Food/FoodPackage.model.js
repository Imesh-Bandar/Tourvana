import mongoose from "mongoose";

const foodPackageSchema = new mongoose.Schema({
    provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Provider ID is required']
    },
    name: {
        type: String,
        required: [true, 'Package name is required'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true
    },
    price: {
        type: mongoose.Schema.Types.Decimal128,
        required: true,
        get: v => parseFloat(v.toString()),
        set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        trim: true
    },
    items: {
        type: [String],
        default: []
    },
    serves: {
        type: Number,
        default: 1
    },
    preparation_time: {
        type: Number, // in minutes
        default: 30
    },
    image_url: {
        type: String,
        default: ''
    },
    is_available: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

const FoodPackage = mongoose.model('food_packages', foodPackageSchema);

export default FoodPackage;
