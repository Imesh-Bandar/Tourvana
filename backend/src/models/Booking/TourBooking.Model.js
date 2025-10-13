import mongoose from 'mongoose';

const tourBookingSchema = new mongoose.Schema({
    booking_number: {
        type: String,
        unique: true
    },
    tourist_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tour_guide_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    destination: {
        type: String,
        required: true
    },
    start_date: {
        type: Date,
        required: true
    },
    end_date: {
        type: Date,
        required: true
    },
    number_of_people: {
        type: Number,
        required: true,
        min: 1
    },
    total_amount: {
        type: Number,
        required: true
    },
    payment_status: {
        type: String,
        enum: ['pending', 'paid', 'refunded', 'failed'],
        default: 'pending'
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'],
        default: 'pending'
    },
    contact_name: String,
    contact_email: String,
    contact_phone: String,
    special_requests: String,
    cancellation_reason: String,
    itinerary: [{
        day: Number,
        activities: [String],
        accommodation: String
    }],
    review: {
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        comment: String,
        created_at: Date
    }
}, {
    timestamps: true
});

// Add pre-save hook to generate booking number if not provided
tourBookingSchema.pre('save', async function (next) {
    if (!this.booking_number) {
        const date = new Date();
        const prefix = 'TOUR';
        const randomPart = Math.floor(10000 + Math.random() * 90000);
        this.booking_number = `${prefix}${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${randomPart}`;
        console.log('Generated booking number:', this.booking_number);
    }
    next();
});

// Create virtual fields for convenience
tourBookingSchema.virtual('duration').get(function () {
    if (this.start_date && this.end_date) {
        const start = new Date(this.start_date);
        const end = new Date(this.end_date);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }
    return 0;
});

// Instance methods
tourBookingSchema.methods.markAsCompleted = function () {
    this.status = 'completed';
    return this.save();
};

tourBookingSchema.methods.cancel = function (reason) {
    this.status = 'cancelled';
    this.cancellation_reason = reason;
    return this.save();
};

// Static methods
tourBookingSchema.statics.findByBookingNumber = function (bookingNumber) {
    return this.findOne({ booking_number: bookingNumber });
};

tourBookingSchema.statics.findTouristBookings = function (touristId) {
    return this.find({ tourist_id: touristId }).sort({ createdAt: -1 });
};

tourBookingSchema.statics.findGuideBookings = function (guideId) {
    return this.find({ tour_guide_id: guideId }).sort({ createdAt: -1 });
};

const TourBooking = mongoose.model('TourBooking', tourBookingSchema);

export default TourBooking;
