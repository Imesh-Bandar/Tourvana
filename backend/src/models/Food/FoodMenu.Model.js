import mongoose from "mongoose";

const foodMenuSchema = new mongoose.Schema({
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Provider ID is required']
  },
  name: {
    type: String,
    required: [true, 'Food name is required'],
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
  image_url: {
    type: String,
    default: ''
  },
  is_available: {
    type: Boolean,
    default: true
  },
  ingredients: {
    type: [String],
    default: []
  },
  dietary_info: {
    type: [String],
    default: []
  },
}, { timestamps: true });

const FoodMenu = mongoose.model('food_items', foodMenuSchema);

export default FoodMenu;