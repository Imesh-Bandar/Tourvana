import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    tourist_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    service_type: {
        type: String,
        enum: ['food', 'event', 'hotel', 'tour_guide'],
        required: true
    },
    service_provider_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    service_item_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    booking_details: {
        // For food orders
        food_items: [{
            item_id: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem' },
            quantity: { type: Number, default: 1 },
            price: { type: Number, required: true }
        }],
        delivery_address: String,
        delivery_date: Date,
        special_instructions: String,
        
        // For events
        event_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
        event_date: Date,
        number_of_tickets: { type: Number, default: 1 },
        
        // For hotels
        room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
        check_in_date: Date,
        check_out_date: Date,
        number_of_guests: { type: Number, default: 1 },
        room_type: String,
        
        // For tour guides
        tour_date: Date,
        duration_hours: { type: Number, default: 4 },
        number_of_people: { type: Number, default: 1 },
        tour_type: String,
        meeting_location: String,
        special_requirements: String
    },
    pricing: {
        base_amount: { type: Number, required: true },
        tax_amount: { type: Number, default: 0 },
        service_fee: { type: Number, default: 0 },
        total_amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' }
    },
    payment_status: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    booking_status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'],
        default: 'pending'
    },
    payment_details: {
        payment_method: String,
        transaction_id: String,
        payment_date: Date,
        refund_amount: Number,
        refund_date: Date
    },
    cancellation_details: {
        cancelled_by: {
            type: String,
            enum: ['tourist', 'provider', 'admin', 'system']
        },
        cancellation_reason: String,
        cancellation_date: Date,
        refund_processed: { type: Boolean, default: false }
    },
    special_requests: String,
    notes: String,
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes for efficient queries
bookingSchema.index({ tourist_id: 1, booking_status: 1 });
bookingSchema.index({ service_provider_id: 1, booking_status: 1 });
bookingSchema.index({ service_type: 1, booking_status: 1 });
bookingSchema.index({ created_at: -1 });

// Pre-save hook to update updated_at
bookingSchema.pre('save', function(next) {
    this.updated_at = new Date();
    next();
});

// Method to calculate total amount
bookingSchema.methods.calculateTotal = function() {
    this.pricing.total_amount = this.pricing.base_amount + this.pricing.tax_amount + this.pricing.service_fee;
    return this.pricing.total_amount;
};

// Method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
    const now = new Date();
    const bookingDate = this.booking_details.event_date || 
                       this.booking_details.tour_date || 
                       this.booking_details.check_in_date;
    
    if (!bookingDate) return true;
    
    const hoursUntilBooking = (new Date(bookingDate) - now) / (1000 * 60 * 60);
    return hoursUntilBooking > 24; // Can cancel up to 24 hours before
};

// Method to get booking summary
bookingSchema.methods.getSummary = function() {
    return {
        id: this._id,
        service_type: this.service_type,
        booking_status: this.booking_status,
        payment_status: this.payment_status,
        total_amount: this.pricing.total_amount,
        created_at: this.created_at
    };
};

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;