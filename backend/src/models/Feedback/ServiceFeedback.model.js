import mongoose from 'mongoose';

const ServiceFeedbackSchema = new mongoose.Schema({
  // Feedback identification
  feedback_id: {
    type: String,
    unique: true,
    required: true
  },
  
  // Relationships
  provider_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  tourist_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  booking_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UniversalBooking',
    required: false // Feedback can be given without booking
  },
  service_id: {
    type: String,
    required: true
  },
  
  // Provider and Service Information
  provider_type: {
    type: String,
    enum: ['food_provider', 'tour_guide', 'event_manager', 'hotel_manager'],
    required: true
  },
  service_type: {
    type: String,
    enum: ['service', 'offer', 'general'],
    required: true
  },
  service_name: {
    type: String,
    required: true
  },
  
  // Rating Details
  overall_rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  
  // Category-specific ratings
  ratings: {
    quality: {
      type: Number,
      min: 1,
      max: 5
    },
    service: {
      type: Number,
      min: 1,
      max: 5
    },
    value_for_money: {
      type: Number,
      min: 1,
      max: 5
    },
    cleanliness: {
      type: Number,
      min: 1,
      max: 5
    },
    punctuality: {
      type: Number,
      min: 1,
      max: 5
    },
    communication: {
      type: Number,
      min: 1,
      max: 5
    },
    location: {
      type: Number,
      min: 1,
      max: 5
    },
    amenities: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  
  // Feedback Content
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  comment: {
    type: String,
    required: true,
    maxlength: 1000
  },
  pros: {
    type: String,
    maxlength: 500
  },
  cons: {
    type: String,
    maxlength: 500
  },
  
  // Experience Details
  experience_date: {
    type: Date,
    required: true
  },
  travel_type: {
    type: String,
    enum: ['solo', 'couple', 'family', 'friends', 'business'],
    default: 'solo'
  },
  would_recommend: {
    type: Boolean,
    default: true
  },
  
  // Media attachments
  images: [{
    url: String,
    caption: String,
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  videos: [{
    url: String,
    caption: String,
    duration: Number,
    uploaded_at: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Engagement metrics
  helpful_count: {
    type: Number,
    default: 0
  },
  not_helpful_count: {
    type: Number,
    default: 0
  },
  report_count: {
    type: Number,
    default: 0
  },
  
  // Users who found this helpful
  helpful_users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Comments on the feedback
  comments: [{
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    user_name: String,
    user_role: {
      type: String,
      enum: ['tourist', 'provider', 'admin']
    },
    comment: {
      type: String,
      required: true,
      maxlength: 500
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    is_provider_response: {
      type: Boolean,
      default: false
    }
  }],
  
  // Provider Response
  provider_response: {
    responded: {
      type: Boolean,
      default: false
    },
    response_date: Date,
    response_text: {
      type: String,
      maxlength: 1000
    },
    action_taken: String
  },
  
  // Verification and Moderation
  is_verified: {
    type: Boolean,
    default: false
  },
  verified_booking: {
    type: Boolean,
    default: false
  },
  verification_date: Date,
  
  // Moderation
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged', 'hidden'],
    default: 'pending',
    index: true
  },
  moderation_notes: String,
  moderated_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderation_date: Date,
  
  // Report details if flagged
  reports: [{
    reported_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      enum: ['spam', 'inappropriate', 'fake', 'offensive', 'other']
    },
    description: String,
    reported_at: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Tags for categorization
  tags: [String],
  
  // Sentiment analysis (can be populated by AI/ML)
  sentiment: {
    score: Number, // -1 to 1
    magnitude: Number, // 0 to infinity
    category: {
      type: String,
      enum: ['very_positive', 'positive', 'neutral', 'negative', 'very_negative']
    }
  },
  
  // SEO and display
  is_featured: {
    type: Boolean,
    default: false
  },
  display_priority: {
    type: Number,
    default: 0
  },
  
  // Analytics
  analytics: {
    view_count: {
      type: Number,
      default: 0
    },
    share_count: {
      type: Number,
      default: 0
    },
    last_viewed: Date,
    engagement_score: {
      type: Number,
      default: 0
    }
  },
  
  // Metadata
  source: {
    type: String,
    enum: ['website', 'mobile_app', 'email_survey', 'api'],
    default: 'website'
  },
  language: {
    type: String,
    default: 'en'
  },
  ip_address: String,
  user_agent: String
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
ServiceFeedbackSchema.index({ provider_id: 1, createdAt: -1 });
ServiceFeedbackSchema.index({ tourist_id: 1, createdAt: -1 });
ServiceFeedbackSchema.index({ service_id: 1, overall_rating: -1 });
ServiceFeedbackSchema.index({ provider_type: 1, status: 1 });
ServiceFeedbackSchema.index({ overall_rating: -1, helpful_count: -1 });
ServiceFeedbackSchema.index({ experience_date: -1 });
ServiceFeedbackSchema.index({ 'sentiment.category': 1 });

// Virtual for average rating
ServiceFeedbackSchema.virtual('average_rating').get(function() {
  const ratings = this.ratings;
  const validRatings = Object.values(ratings).filter(r => r && r > 0);
  if (validRatings.length === 0) return this.overall_rating;
  const sum = validRatings.reduce((acc, val) => acc + val, 0);
  return (sum / validRatings.length).toFixed(1);
});

// Virtual for engagement rate
ServiceFeedbackSchema.virtual('engagement_rate').get(function() {
  const total = this.helpful_count + this.not_helpful_count;
  if (total === 0) return 0;
  return ((this.helpful_count / total) * 100).toFixed(1);
});

// Generate unique feedback ID
ServiceFeedbackSchema.pre('save', async function(next) {
  if (this.isNew) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    this.feedback_id = `FB${timestamp}${String(random).padStart(3, '0')}`;
    
    // Calculate initial engagement score
    this.calculateEngagementScore();
  }
  next();
});

// Method to mark as helpful
ServiceFeedbackSchema.methods.markAsHelpful = async function(userId) {
  if (!this.helpful_users.includes(userId)) {
    this.helpful_users.push(userId);
    this.helpful_count += 1;
    this.calculateEngagementScore();
    return this.save();
  }
  return this;
};

// Method to mark as not helpful
ServiceFeedbackSchema.methods.markAsNotHelpful = async function() {
  this.not_helpful_count += 1;
  this.calculateEngagementScore();
  return this.save();
};

// Method to add provider response
ServiceFeedbackSchema.methods.addProviderResponse = async function(responseText, actionTaken) {
  this.provider_response = {
    responded: true,
    response_date: new Date(),
    response_text: responseText,
    action_taken: actionTaken
  };
  return this.save();
};

// Method to add comment
ServiceFeedbackSchema.methods.addComment = async function(userId, userName, userRole, comment, isProviderResponse = false) {
  this.comments.push({
    user_id: userId,
    user_name: userName,
    user_role: userRole,
    comment,
    is_provider_response: isProviderResponse,
    timestamp: new Date()
  });
  return this.save();
};

// Method to report feedback
ServiceFeedbackSchema.methods.reportFeedback = async function(userId, reason, description) {
  this.reports.push({
    reported_by: userId,
    reason,
    description,
    reported_at: new Date()
  });
  this.report_count += 1;
  
  // Auto-flag if too many reports
  if (this.report_count >= 3 && this.status === 'approved') {
    this.status = 'flagged';
  }
  
  return this.save();
};

// Method to calculate engagement score
ServiceFeedbackSchema.methods.calculateEngagementScore = function() {
  const helpfulWeight = 2;
  const commentWeight = 3;
  const viewWeight = 0.1;
  const shareWeight = 1;
  
  this.analytics.engagement_score = 
    (this.helpful_count * helpfulWeight) +
    (this.comments.length * commentWeight) +
    ((this.analytics.view_count || 0) * viewWeight) +
    ((this.analytics.share_count || 0) * shareWeight) -
    (this.not_helpful_count * 0.5) -
    (this.report_count * 5);
    
  return this.analytics.engagement_score;
};

// Method to increment view count
ServiceFeedbackSchema.methods.incrementViewCount = async function() {
  this.analytics.view_count += 1;
  this.analytics.last_viewed = new Date();
  return this.save();
};

// Static method to get provider feedback summary
ServiceFeedbackSchema.statics.getProviderSummary = async function(providerId) {
  const summary = await this.aggregate([
    { 
      $match: { 
        provider_id: mongoose.Types.ObjectId(providerId),
        status: 'approved'
      } 
    },
    {
      $group: {
        _id: null,
        total_reviews: { $sum: 1 },
        average_rating: { $avg: '$overall_rating' },
        five_star: { $sum: { $cond: [{ $eq: ['$overall_rating', 5] }, 1, 0] } },
        four_star: { $sum: { $cond: [{ $eq: ['$overall_rating', 4] }, 1, 0] } },
        three_star: { $sum: { $cond: [{ $eq: ['$overall_rating', 3] }, 1, 0] } },
        two_star: { $sum: { $cond: [{ $eq: ['$overall_rating', 2] }, 1, 0] } },
        one_star: { $sum: { $cond: [{ $eq: ['$overall_rating', 1] }, 1, 0] } },
        total_helpful: { $sum: '$helpful_count' },
        recommendation_rate: {
          $avg: { $cond: ['$would_recommend', 1, 0] }
        },
        categories: {
          $push: {
            quality: '$ratings.quality',
            service: '$ratings.service',
            value: '$ratings.value_for_money',
            cleanliness: '$ratings.cleanliness'
          }
        }
      }
    },
    {
      $project: {
        total_reviews: 1,
        average_rating: { $round: ['$average_rating', 1] },
        rating_distribution: {
          five: '$five_star',
          four: '$four_star',
          three: '$three_star',
          two: '$two_star',
          one: '$one_star'
        },
        total_helpful: 1,
        recommendation_percentage: {
          $multiply: ['$recommendation_rate', 100]
        }
      }
    }
  ]);
  
  return summary[0] || {
    total_reviews: 0,
    average_rating: 0,
    rating_distribution: { five: 0, four: 0, three: 0, two: 0, one: 0 },
    total_helpful: 0,
    recommendation_percentage: 0
  };
};

// Static method to get top reviews for a service
ServiceFeedbackSchema.statics.getTopReviews = async function(serviceId, limit = 10) {
  return this.find({
    service_id: serviceId,
    status: 'approved'
  })
  .sort('-helpful_count -overall_rating -createdAt')
  .limit(limit)
  .populate('tourist_id', 'name profile_picture')
  .exec();
};

// Static method to get recent reviews
ServiceFeedbackSchema.statics.getRecentReviews = async function(providerId, limit = 10) {
  return this.find({
    provider_id: providerId,
    status: 'approved'
  })
  .sort('-createdAt')
  .limit(limit)
  .populate('tourist_id', 'name profile_picture')
  .exec();
};

const ServiceFeedback = mongoose.model('ServiceFeedback', ServiceFeedbackSchema);

export default ServiceFeedback;