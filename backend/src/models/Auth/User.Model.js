import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true
  },
  password_hash: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password in queries by default
  },
  contact_number: {
    type: String,
    required: false
  },
  profile_picture: {
    type: String,
    default: ''
  },
  // Explicitly define primary_role field with index for faster lookups
  primary_role: {
    type: String,
    required: [true, 'Role is required'],
    enum: ['admin', 'tourist', 'tour_guide', 'food_provider', 'event_manager', 'hotel_manager'],
    default: 'tourist',
    index: true // Add index to improve query performance
  },
  is_active: {
    type: Boolean,
    default: true
  },
  // Add created_at field to satisfy MongoDB validation
  created_at: {
    type: Date,
    default: Date.now,
    required: true
  },
  verification_status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  last_login: {
    type: Date,
    default: Date.now
  },
  roles: {
    tourist: {
      nationality: String,
      preferred_language: String,
      interests: [String],
      registration_date: Date
    },
    tour_guide: {
      experience_level: String,
      bio: String,
      languages_spoken: [String],
      license_number: String,
      verification_documents: [String],
      specializations: [String],
      hourly_rate: Number,
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      approval_date: Date,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rejection_reason: String,
      rejection_date: Date,
      approval_comments: String
    },
    food_provider: {
      business_name: String,
      description: String,
      cuisine_type: [String],
      license_number: String,
      delivery_areas: [String],
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      approval_date: Date,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rejection_reason: String,
      rejection_date: Date,
      approval_comments: String
    },
    event_manager: {
      organization_name: String,
      description: String,
      license_number: String,
      event_categories: [String],
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      approval_date: Date,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rejection_reason: String,
      rejection_date: Date,
      approval_comments: String
    },
    hotel_manager: {
      hotel_name: String,
      description: String,
      license_number: String,
      facilities: [String],
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      approval_date: Date,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rejection_reason: String,
      rejection_date: Date,
      approval_comments: String
    },
    admin: {
      admin_level: {
        type: String,
        enum: ['basic', 'super'],
        default: 'basic'
      },
      assigned_at: Date
    }
  },
  email_verification_token: String,
  email_verification_expires: Date,
  reset_password_token: String,
  reset_password_expires: Date
}, {
  timestamps: true // This creates createdAt and updatedAt fields, but we still need created_at for compatibility
});

// -----------------------------------------------------------------------------
// Geospatial Location (applies to all user roles)
// -----------------------------------------------------------------------------
// Adding a GeoJSON Point schema definition allows us to perform geospatial
// queries (e.g., find providers within a radius). The coordinates array must
// follow the order [longitude, latitude].

userSchema.add({
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    // [lng, lat]
    coordinates: {
      type: [Number],
      index: '2dsphere',
      default: [0, 0]
    },
    address: String,
    city: String,
    country: String
  }
});

// Pre-save hook to hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash the password if it's modified
  if (!this.isModified('password_hash')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password_hash = await bcrypt.hash(this.password_hash, salt);

    // Ensure created_at is set to satisfy MongoDB validation
    if (!this.created_at) {
      this.created_at = new Date();
    }

    next();
  } catch (error) {
    next(error);
  }
});

/**
 * Compare provided password with stored hash
 * @param {String} password - Password to compare
 * @returns {Boolean} - True if passwords match
 */
userSchema.methods.comparePassword = async function (password) {
  try {
    // First, check if inputs are valid
    if (!password) {
      console.error('Missing password in comparePassword method');
      throw new Error('Password must be provided for comparison');
    }

    if (!this.password_hash) {
      console.error('User record is missing password_hash');
      throw new Error('User password hash is not available for comparison');
    }

    // Now safely compare passwords
    return await bcrypt.compare(password, this.password_hash);
  } catch (error) {
    console.error('Password comparison error:', error);
    throw new Error(`Password comparison failed: ${error.message}`);
  }
};

// Method to generate JWT token
userSchema.methods.generateAuthToken = function () {
  // Make sure we're including the primary_role in the token
  return jwt.sign({
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.primary_role
  },
    process.env.JWT_SECRET,
    { expiresIn: '24h' });
};

// Method to update last login timestamp
userSchema.methods.updateLastLogin = async function () {
  this.last_login = new Date();
  return this.save();
};

const User = mongoose.model('User', userSchema);

export default User;
