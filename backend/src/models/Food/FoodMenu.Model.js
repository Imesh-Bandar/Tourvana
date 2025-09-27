import mongoose from "mongoose"; 

const foodMenuSchema = new mongoose.Schema({
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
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
    type: mongoose.Schema.Types.Decimal128, // allows 10.30 exact
    required: true,
    get: (v) => parseFloat(v.toString()), // converts to normal number when reading
    set: (v) => parseFloat(v).toFixed(2)   // ensures two decimal places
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
});

const FoodMenu = mongoose.model('food_items', foodMenuSchema);

export default FoodMenu;