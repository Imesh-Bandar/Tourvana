import mongoose from "mongoose";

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
  delivery_location: {
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },
    place_id: String,
    formatted_address: String,
    delivery_instructions: String
  },
  special_instructions: {
    type: String,
    default: ""
  },
  payment_status: {
    type: String,
    enum: ["pending", "completed", "failed", "refunded"],
    default: "pending"
  },
  payment_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Payment",
    index: true
  },
  payment_method: {
    type: String,
    enum: ["card", "cash", "digital_wallet"],
    required: true,
    default: "card"
  },
  stripe_payment_intent_id: String,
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
