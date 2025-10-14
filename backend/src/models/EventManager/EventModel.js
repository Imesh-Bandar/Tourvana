// import mongoose from 'mongoose';
// /**
//  * Event Model Schema
//  * For event managers to create and manage events
//  */
// const eventSchema = new mongoose.Schema({
//   manager_id: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     required: true
//   },
//   title: {
//     type: String,
//     required: true,
//     trim: true
//   },
//   description: {
//     type: String,
//     required: true
//   },
//   event_type: {
//     type: String,
//     required: true,
//     enum: ['concert', 'festival', 'conference', 'workshop', 'sports', 'art', 'food', 'cultural', 'networking', 'charity', 'educational', 'other']
//   },
//   cover_image: {
//     type: String,
//     default: ''
//   },
//   images: [{
//     type: String
//   }],
//   event_date: {
//     type: Date,
//     required: true
//   },
//   end_date: {
//     type: Date
//   },
//   start_time: {
//     type: String,
//     required: true
//   },
//   end_time: {
//     type: String
//   },
//   is_multi_day: {
//     type: Boolean,
//     default: false
//   },
//   duration: {
//     type: Number, // Duration in minutes
//     default: 60
//   },
//   location: {
//     type: String,
//     required: true
//   },
//   venue_name: {
//     type: String
//   },
//   coordinates: {
//     latitude: {
//       type: Number
//     },
//     longitude: {
//       type: Number
//     }
//   },
//   capacity: {
//     type: Number,
//     min: 1
//   },
//   sold_tickets: {
//     type: Number,
//     default: 0
//   },
//   ticket_price: {
//     type: Number,
//     default: 0
//   },
//   ticket_types: [{
//     name: {
//       type: String
//     },
//     price: {
//       type: Number,
//       min: 0
//     },
//     available: {
//       type: Number,
//       min: 0
//     },
//     sold: {
//       type: Number,
//       default: 0
//     },
//     description: {
//       type: String
//     }
//   }],
//   early_bird: {
//     price: {
//       type: Number,
//       min: 0
//     },
//     end_date: {
//       type: Date
//     },
//     is_active: {
//       type: Boolean,
//       default: false
//     }
//   },
//   is_free: {
//     type: Boolean,
//     default: false
//   },
//   is_virtual: {
//     type: Boolean,
//     default: false
//   },
//   virtual_event_link: {
//     type: String
//   },
//   is_public: {
//     type: Boolean,
//     default: true
//   },
//   categories: [{
//     type: String
//   }],
//   tags: [{
//     type: String
//   }],
//   featured_speakers: [{
//     name: {
//       type: String
//     },
//     title: {
//       type: String
//     },
//     bio: {
//       type: String
//     },
//     image: {
//       type: String
//     }
//   }],
//   schedule: [{
//     title: {
//       type: String
//     },
//     description: {
//       type: String
//     },
//     speaker: {
//       type: String
//     },
//     start_time: {
//       type: String
//     },
//     end_time: {
//       type: String
//     },
//     day: {
//       type: Number,
//       default: 1
//     }
//   }],
//   sponsors: [{
//     name: {
//       type: String
//     },
//     logo: {
//       type: String
//     },
//     level: {
//       type: String,
//       enum: ['platinum', 'gold', 'silver', 'bronze', 'partner']
//     }
//   }],
//   faq: [{
//     question: {
//       type: String
//     },
//     answer: {
//       type: String
//     }
//   }],
//   registration_required: {
//     type: Boolean,
//     default: true
//   },
//   registration_deadline: {
//     type: Date
//   },
//   cancellation_policy: {
//     type: String
//   },
//   amenities: [{
//     type: String
//   }],
//   accessibility_options: [{
//     type: String
//   }],
//   is_featured: {
//     type: Boolean,
//     default: false
//   },
//   meta: {
//     views: {
//       type: Number,
//       default: 0
//     },
//     shares: {
//       type: Number,
//       default: 0
//     }
//   },
//   reviews: {
//     average_rating: {
//       type: Number,
//       default: 0,
//       min: 0,
//       max: 5
//     },
//     count: {
//       type: Number,
//       default: 0
//     }
//   },
//   status: {
//     type: String,
//     enum: ['draft', 'published', 'cancelled', 'completed', 'postponed'],
//     default: 'published'
//   }
// }, {
//   timestamps: true
// });

// // Indexes for efficient queries
// eventSchema.index({ manager_id: 1 });
// eventSchema.index({ event_type: 1 });
// eventSchema.index({ event_date: 1 });
// eventSchema.index({ location: 1 });
// eventSchema.index({ ticket_price: 1 });
// eventSchema.index({ is_public: 1 });
// eventSchema.index({ status: 1 });
// eventSchema.index({ 'reviews.average_rating': -1 });
// // Calculate availability
// eventSchema.methods.getAvailableTickets = function() {
//   return this.capacity ? Math.max(0, this.capacity - this.sold_tickets) : Infinity;
// };
// export default mongoose.model('Event', eventSchema);

import mongoose from 'mongoose';

/**
 * Event Model Schema
 * For event managers to create and manage events
 */
const eventSchema = new mongoose.Schema({
  manager_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  event_type: {
    type: String,
    required: true,
    enum: ['concert', 'festival', 'conference', 'workshop', 'sports', 'art', 'food', 'cultural', 'networking', 'charity', 'educational', 'other']
  },
  cover_image: {
    type: String,
    default: ''
  },
  images: [{
    type: String
  }],
  event_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date
  },
  start_time: {
    type: String,
    required: true
  },
  end_time: {
    type: String
  },
  is_multi_day: {
    type: Boolean,
    default: false
  },
  duration: {
    type: Number, // Duration in minutes
    default: 60
  },
  location: {
    type: String,
    required: true
  },
  venue_name: {
    type: String
  },
  coordinates: {
    latitude: {
      type: Number
    },
    longitude: {
      type: Number
    }
  },
  capacity: {
    type: Number,
    min: 1
  },
  sold_tickets: {
    type: Number,
    default: 0
  },
  ticket_price: {
    type: Number,
    default: 0
  },
  ticket_types: [{
    name: {
      type: String
    },
    price: {
      type: Number,
      min: 0
    },
    available: {
      type: Number,
      min: 0
    },
    sold: {
      type: Number,
      default: 0
    },
    description: {
      type: String
    }
  }],
  early_bird: {
    price: {
      type: Number,
      min: 0
    },
    end_date: {
      type: Date
    },
    is_active: {
      type: Boolean,
      default: false
    }
  },
  is_free: {
    type: Boolean,
    default: false
  },
  is_virtual: {
    type: Boolean,
    default: false
  },
  virtual_event_link: {
    type: String
  },
  is_public: {
    type: Boolean,
    default: true
  },
  is_active: {
    type: Boolean,
    default: true
  },
  requirements: {
    type: String,
    default: ''
  },
  age_restrictions: {
    type: String,
    default: ''
  },
  categories: [{
    type: String
  }],
  tags: [{
    type: String
  }],
  featured_speakers: [{
    name: {
      type: String
    },
    title: {
      type: String
    },
    bio: {
      type: String
    },
    image: {
      type: String
    }
  }],
  schedule: [{
    title: {
      type: String
    },
    description: {
      type: String
    },
    speaker: {
      type: String
    },
    start_time: {
      type: String
    },
    end_time: {
      type: String
    },
    day: {
      type: Number,
      default: 1
    }
  }],
  sponsors: [{
    name: {
      type: String
    },
    logo: {
      type: String
    },
    level: {
      type: String,
      enum: ['platinum', 'gold', 'silver', 'bronze', 'partner']
    }
  }],
  faq: [{
    question: {
      type: String
    },
    answer: {
      type: String
    }
  }],
  registration_required: {
    type: Boolean,
    default: true
  },
  registration_deadline: {
    type: Date
  },
  cancellation_policy: {
    type: String
  },
  amenities: [{
    type: String
  }],
  accessibility_options: [{
    type: String
  }],
  is_featured: {
    type: Boolean,
    default: false
  },
  meta: {
    views: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  },
  reviews: {
    average_rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed', 'postponed'],
    default: 'published'
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
eventSchema.index({ manager_id: 1 });
eventSchema.index({ event_type: 1 });
eventSchema.index({ event_date: 1 });
eventSchema.index({ location: 1 });
eventSchema.index({ ticket_price: 1 });
eventSchema.index({ is_public: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ 'reviews.average_rating': -1 });

// Calculate availability
eventSchema.methods.getAvailableTickets = function() {
  return this.capacity ? Math.max(0, this.capacity - this.sold_tickets) : Infinity;
};

export default mongoose.model('Event', eventSchema);
