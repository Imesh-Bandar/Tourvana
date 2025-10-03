import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
    event_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true
    },
    manager_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    ticket_name: {
        type: String,
        required: true,
        trim: true
    },
    ticket_type: {
        type: String,
        enum: ['vip', 'standard', 'early_bird', 'group', 'student', 'senior', 'general', 'premium', 'other'],
        default: 'general'
    },
    description: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    sold_count: {
        type: Number,
        default: 0,
        min: 0
    },
    available_from: {
        type: Date,
        default: Date.now
    },
    available_until: {
        type: Date
    },
    benefits: [String], // What's included with this ticket
    restrictions: [String], // Any restrictions for this ticket type
    is_active: {
        type: Boolean,
        default: true
    },
    max_per_booking: {
        type: Number,
        default: 10,
        min: 1
    },
    min_per_booking: {
        type: Number,
        default: 1,
        min: 1
    }
}, {
    timestamps: true
});

// Indexes
ticketSchema.index({ event_id: 1 });
ticketSchema.index({ manager_id: 1 });
ticketSchema.index({ is_active: 1 });

// Virtual for available quantity
ticketSchema.virtual('available_quantity').get(function () {
    return Math.max(0, this.quantity - this.sold_count);
});

// Virtual for is_sold_out
ticketSchema.virtual('is_sold_out').get(function () {
    return this.sold_count >= this.quantity;
});

// Virtual for is_available (checks both sold out and date availability)
ticketSchema.virtual('is_available').get(function () {
    const now = new Date();
    const afterStart = !this.available_from || now >= this.available_from;
    const beforeEnd = !this.available_until || now <= this.available_until;
    return this.is_active && !this.is_sold_out && afterStart && beforeEnd;
});

// Enable virtuals in JSON
ticketSchema.set('toJSON', { virtuals: true });
ticketSchema.set('toObject', { virtuals: true });

const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);

export default Ticket;
