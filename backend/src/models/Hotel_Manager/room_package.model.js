import mongoose from "mongoose";

const packageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  room_ids: [{ type: mongoose.Schema.Types.ObjectId, ref: "Room" }], // Rooms included in the package
  price_per_night: { type: Number, required: true },
  package_type: { 
    type: String, 
    enum: ["weekend", "family", "romantic", "adventure", "budget"],
    required: true
  },
  amenities: [String],
  max_people: { type: Number },
  images: [String],
  availability: [
    {
      date: { type: Date, required: true },
      isBooked: { type: Boolean, default: false },
    }
  ],
}, { timestamps: true ,
     collection: "room_packages"
});

const Package = mongoose.model("Package", packageSchema);

export default Package;
