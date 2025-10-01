import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    organizer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        enum: ['conference', 'workshop', 'seminar', 'networking', 'cultural', 'entertainment', 'sports', 'food', 'music', 'art', 'other'],
        default: 'other'
    },
    event_date: {
        type: Date,
        required: true
    },
    start_time: {
        type: Date,
        required: true
    },
    end_time: {
        type: Date,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    venue_details: {
        name: String,
        address: String,
        capacity: Number,
        facilities: [String]
    },
    capacity: {
        type: Number,
        required: true,
        min: 1
    },
    registered_count: {
        type: Number,
        default: 0,
        min: 0
    },
    price: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    currency: {
        type: String,
        default: 'USD'
    },
    image_url: {
        type: String
    },
    images: [String],
    tags: [String],
    requirements: [String],
    inclusions: [String],
    exclusions: [String],
    cancellation_policy: {
        type: String,
        default: 'Standard cancellation policy applies'
    },
    refund_policy: {
        type: String,
        default: 'Refunds available up to 24 hours before event'
    },
    is_active: {
        type: Boolean,
        default: true
    },
    is_featured: {
        type: Boolean,
        default: false
    },
    is_public: {
        type: Boolean,
        default: true
    },
    registration_deadline: {
        type: Date
    },
    min_age: {
        type: Number,
        min: 0
    },
    max_age: {
        type: Number
    },
    dress_code: String,
    language: {
        type: String,
        default: 'English'
    },
    difficulty_level: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced', 'all_levels'],
        default: 'all_levels'
    },
    contact_info: {
        phone: String,
        email: String,
        website: String
    },
    social_links: {
        facebook: String,
        instagram: String,
        twitter: String,
        linkedin: String
    },
    agenda: [{
        time: String,
        activity: String,
        duration: String,
        speaker: String
    }],
    speakers: [{
        name: String,
        bio: String,
        image: String,
        designation: String,
        company: String
    }],
    sponsors: [{
        name: String,
        logo: String,
        website: String,
        level: {
            type: String,
            enum: ['platinum', 'gold', 'silver', 'bronze', 'partner']
        }
    }],
    feedback_enabled: {
        type: Boolean,
        default: true
    },
    average_rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    total_reviews: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'cancelled', 'completed', 'postponed'],
        default: 'draft'
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updated_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes
eventSchema.index({ organizer_id: 1 });
eventSchema.index({ event_date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ location: 1 });
eventSchema.index({ is_active: 1 });
eventSchema.index({ is_featured: 1 });

// Virtual for available spots
eventSchema.virtual('available_spots').get(function () {
    return Math.max(0, this.capacity - this.registered_count);
});

// Virtual for is_sold_out
eventSchema.virtual('is_sold_out').get(function () {
    return this.registered_count >= this.capacity;
});

// Check if model already exists before compiling
const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);

export default Event;
