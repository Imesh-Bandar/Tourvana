const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  primary_role: {
    type: String,
    enum: ['customer', 'admin', 'event_manager', 'hotel_manager', 'food_provider', 'tour_guide'],
    default: 'customer'
  },
  verification_status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: function() {
      return this.primary_role === 'customer' || this.primary_role === 'admin' ? 'verified' : 'pending';
    }
  },
  profile_picture: {
    type: String,
    default: null
  },
  roles: {
    tour_guide: {
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      experience_years: Number,
      languages: [String],
      specializations: [String],
      hourly_rate: Number,
      bio: String,
      location: String,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      approval_date: Date
    },
    hotel_manager: {
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      hotel_name: String,
      hotel_address: String,
      contact_number: String,
      license_number: String,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      approval_date: Date
    },
    event_manager: {
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      company_name: String,
      experience_years: Number,
      event_types: [String],
      portfolio_url: String,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      approval_date: Date
    },
    food_provider: {
      approval_status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
      },
      restaurant_name: String,
      cuisine_types: [String],
      location: String,
      contact_number: String,
      approved_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      approval_date: Date
    }
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  review_count: {
    type: Number,
    default: 0
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ primary_role: 1 });
userSchema.index({ verification_status: 1 });
userSchema.index({ 'roles.tour_guide.approval_status': 1 });
userSchema.index({ 'roles.hotel_manager.approval_status': 1 });
userSchema.index({ 'roles.event_manager.approval_status': 1 });
userSchema.index({ 'roles.food_provider.approval_status': 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get public profile
userSchema.methods.getPublicProfile = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

// Check if user has specific role
userSchema.methods.hasRole = function(role) {
  return this.primary_role === role || (this.roles && this.roles[role]);
};

// Check if user is approved for a role
userSchema.methods.isApprovedFor = function(role) {
  if (role === 'customer' || role === 'admin') return true;
  return this.roles && this.roles[role] && this.roles[role].approval_status === 'approved';
};

module.exports = mongoose.model('User', userSchema);