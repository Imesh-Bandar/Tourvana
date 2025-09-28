import mongoose from "mongoose";
import { locationSchema } from '../Location/Location.model.js';

const orderItemSchema = new mongoose.Schema({
  item_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "food_items", // links to FoodMenu
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  }
}, { _id: false });

const foodOrderSchema = new mongoose.Schema({
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",  // links to tourist 
    required: true
  },
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",  // links to provider 
    required: true
  },
  order_date: {
    type: Date,
    default: Date.now
  },
  total_amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "preparing", "delivering", "delivered", "cancelled"],
    default: "pending"
  },
  delivery_address: {
    type: String,
    required: true,
    trim: true
  },
  delivery_location: locationSchema,
  special_instructions: {
    type: String,
    default: ""
  },
  payment_status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed", "refunded", "partially_refunded"],
    default: "pending"
  },
  payment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "payments",
    index: true
  },
  stripe_payment_intent_id: {
    type: String,
    index: true
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: (arr) => arr.length > 0
  }
});

// Enable toJSON getters (so Decimal128 converts nicely)
foodOrderSchema.set("toJSON", { getters: true });
foodOrderSchema.set("toObject", { getters: true });

const FoodOrder = mongoose.model("food_orders", foodOrderSchema);

export default FoodOrder;
