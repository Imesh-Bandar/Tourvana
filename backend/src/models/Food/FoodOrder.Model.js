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
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",  // links to provider 
    required: true
  },
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",  // links to tourist 
    required: true
  },
  order_number: {
    type: String,
    required: true,
    unique: true
  },
  items: {
    type: [orderItemSchema],
    required: true,
    validate: (arr) => arr.length > 0
  },
  subtotal: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  delivery_fee: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  tax: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  total_amount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "preparing", "ready", "delivered", "completed", "cancelled", "rejected"],
    default: "pending"
  },
  delivery_address: {
    full_address: {
      type: String,
      required: true,
      trim: true
    },
    coordinates: {
      lat: {
        type: Number,
        required: true
      },
      lng: {
        type: Number,
        required: true
      }
    }
  },
  contact_name: {
    type: String,
    required: true,
    trim: true
  },
  contact_phone: {
    type: String,
    required: true,
    trim: true
  },
  provider_response: {
    type: String,
    default: ""
  },
  status_updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Enable toJSON getters (so Decimal128 converts nicely)
foodOrderSchema.set("toJSON", { getters: true });
foodOrderSchema.set("toObject", { getters: true });

const FoodOrder = mongoose.model("food_orders", foodOrderSchema);

export default FoodOrder;
