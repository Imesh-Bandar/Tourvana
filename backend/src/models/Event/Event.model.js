import mongoose from 'mongoose';

/**
 * Event Model
 */
const eventSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    event_date: {
        type: Date,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: [
            'concert', 'festival', 'workshop', 'conference', 'exhibition', 'sports', 'party', 'networking', 'cultural', 'food & drink'
        ],
        default: 'cultural'
    },
    ticket_price: {
        type: Number,
        required: true,
        min: 0
    },
    event_manager_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',  // Ensure this matches your User model name
        required: true
    },
    is_active: {
        type: Boolean,
        default: true
    },
    cover_image: {
        type: String,
        default: ''
    },
    images: [String], // keep for future use
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Add indexes for better query performance
eventSchema.index({ is_active: 1 });
eventSchema.index({ event_date: 1 });
eventSchema.index({ manager: 1 });

// Check if model exists before compiling
const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);

export default Event;