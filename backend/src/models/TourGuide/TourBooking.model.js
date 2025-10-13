import mongoose from 'mongoose';

const tripBookingSchema = new mongoose.Schema({
    tourist_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    guide_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    booking_number: {
        type: String,
        unique: true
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
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rejected'],
        default: 'pending'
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
    trip_package_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'TripPackage'
    },
    special_requests: String,
    cancellation_reason: String,
    cancelled_at: Date,
    cancelled_by: mongoose.Schema.Types.ObjectId,
    guide_response: String,
    response_date: Date
}, {
    timestamps: true
});

// Generate booking number before saving
tripBookingSchema.pre('save', async function (next) {
    if (!this.booking_number) {
        const count = await this.constructor.countDocuments();
        this.booking_number = `TB${Date.now()}${count}`;
        console.log('Generated TourGuide booking number:', this.booking_number);
    }
    next();
});

// Instance methods
tripBookingSchema.methods.canBeCancelled = function () {
    const now = new Date();
    const startDate = new Date(this.start_date);
    const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);
    return hoursUntilStart > 24; // Can cancel if more than 24 hours before start
};

tripBookingSchema.methods.calculateCancellationCharges = function () {
    const now = new Date();
    const startDate = new Date(this.start_date);
    const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);

    if (hoursUntilStart > 72) {
        return 0; // No charges if cancelled more than 72 hours before
    } else if (hoursUntilStart > 24) {
        return this.total_amount * 0.1; // 10% charge if cancelled 24-72 hours before
    } else {
        return this.total_amount * 0.5; // 50% charge if cancelled less than 24 hours before
    }
};

tripBookingSchema.methods.calculateRefund = function () {
    const cancellationCharges = this.calculateCancellationCharges();
    return Math.max(0, this.total_amount - cancellationCharges);
};

const TourBooking = mongoose.models.TourGuideBooking || mongoose.model('TourGuideBooking', tripBookingSchema);

export default TourBooking;

