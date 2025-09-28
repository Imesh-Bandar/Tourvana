import mongoose from "mongoose";

// Location schema for embedding in other documents
const locationSchema = new mongoose.Schema({
  // Address Information
  formatted_address: {
    type: String,
    trim: true
  },
  street_address: {
    type: String,
    trim: true
  },
  city: {
    type: String,
    trim: true,
    index: true
  },
  state: {
    type: String,
    trim: true
  },
  postal_code: {
    type: String,
    trim: true
  },
  country: {
    type: String,
    trim: true,
    default: "Sri Lanka"
  },
  
  // Geographic Coordinates
  coordinates: {
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
      validate: {
        validator: function(v) {
          return v >= -90 && v <= 90;
        },
        message: 'Latitude must be between -90 and 90'
      }
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
      validate: {
        validator: function(v) {
          return v >= -180 && v <= 180;
        },
        message: 'Longitude must be between -180 and 180'
      }
    }
  },
  
  // Google Maps specific data
  google_place_id: {
    type: String,
    unique: true,
    sparse: true, // Allow multiple null values
    index: true
  },
  google_place_types: [{
    type: String
  }],
  
  // Additional location metadata
  timezone: String,
  plus_code: String, // Google Plus Code
  
  // Verification status
  is_verified: {
    type: Boolean,
    default: false
  },
  verified_at: Date,
  
  // Usage tracking
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, { 
  _id: false, // Don't create _id for embedded documents
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// GeoJSON Point schema for geospatial queries
const geoPointSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    required: true,
    default: 'Point'
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    required: true,
    validate: {
      validator: function(v) {
        return v.length === 2 && 
               v[0] >= -180 && v[0] <= 180 && // longitude
               v[1] >= -90 && v[1] <= 90;     // latitude
      },
      message: 'Coordinates must be [longitude, latitude] with valid ranges'
    }
  }
}, { _id: false });

// Service Area schema for providers
const serviceAreaSchema = new mongoose.Schema({
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  
  // Service area definition
  area_name: {
    type: String,
    required: true,
    trim: true
  },
  area_type: {
    type: String,
    enum: ["city", "district", "province", "custom_radius", "custom_polygon"],
    required: true
  },
  
  // For radius-based service areas
  center_location: locationSchema,
  service_radius: {
    type: Number, // in kilometers
    min: 0,
    max: 1000
  },
  
  // For polygon-based service areas
  boundary_coordinates: [{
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
  }],
  
  // Service details
  is_active: {
    type: Boolean,
    default: true
  },
  delivery_fee: {
    type: mongoose.Schema.Types.Decimal128,
    default: 0,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  minimum_order: {
    type: mongoose.Schema.Types.Decimal128,
    default: 0,
    get: (v) => parseFloat(v.toString()),
    set: (v) => parseFloat(v).toFixed(2)
  },
  
  // Timestamps
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Enable toJSON getters
serviceAreaSchema.set("toJSON", { getters: true });
serviceAreaSchema.set("toObject", { getters: true });

// Indexes for geospatial queries
serviceAreaSchema.index({ provider_id: 1, is_active: 1 });
serviceAreaSchema.index({ "center_location.coordinates": "2dsphere" });

// Method to check if a point is within service area
serviceAreaSchema.methods.isLocationWithinArea = function(latitude, longitude) {
  if (this.area_type === 'custom_radius') {
    const distance = this.calculateDistance(
      this.center_location.coordinates.latitude,
      this.center_location.coordinates.longitude,
      latitude,
      longitude
    );
    return distance <= this.service_radius;
  }
  
  // For polygon areas, implement point-in-polygon algorithm
  if (this.area_type === 'custom_polygon' && this.boundary_coordinates.length > 2) {
    return this.isPointInPolygon(latitude, longitude, this.boundary_coordinates);
  }
  
  return false;
};

// Helper method to calculate distance between two points
serviceAreaSchema.methods.calculateDistance = function(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = this.toRadians(lat2 - lat1);
  const dLon = this.toRadians(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Helper method to convert degrees to radians
serviceAreaSchema.methods.toRadians = function(degrees) {
  return degrees * (Math.PI / 180);
};

// Helper method for point-in-polygon test
serviceAreaSchema.methods.isPointInPolygon = function(lat, lon, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    if (((polygon[i].latitude > lat) !== (polygon[j].latitude > lat)) &&
        (lon < (polygon[j].longitude - polygon[i].longitude) * (lat - polygon[i].latitude) / 
         (polygon[j].latitude - polygon[i].latitude) + polygon[i].longitude)) {
      inside = !inside;
    }
  }
  return inside;
};

const ServiceArea = mongoose.model("service_areas", serviceAreaSchema);

export { locationSchema, geoPointSchema, ServiceArea };
export default ServiceArea;