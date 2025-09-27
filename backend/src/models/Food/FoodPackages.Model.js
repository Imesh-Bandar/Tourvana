import mongoose from "mongoose";

const mealPackageSchema = new mongoose.Schema({
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  package_name: {
    type: String,
    required: [true, 'Package name is required'],
    trim: true
  },
  display_name: {
    type: String,
    required: [true, 'Display name is required'],
    trim: true
  },
  package_type: {
    type: String,
    required: true,
    default: 'meal_package'
  },
  food_items: [
    {
      item_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'food_items',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      is_optional: {
        type: Boolean,
        default: false
      },
      category_in_package: {
        type: String,
        trim: true
      }
    }
  ],
  total_price: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: v => parseFloat(v.toString()),
    set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
  },
  discounted_price: {
    type: mongoose.Schema.Types.Decimal128,
    get: v => parseFloat(v.toString()),
    set: v => mongoose.Types.Decimal128.fromString(parseFloat(v).toFixed(2))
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

const MealPackage = mongoose.model('meal_packages', mealPackageSchema);

export default MealPackage;
