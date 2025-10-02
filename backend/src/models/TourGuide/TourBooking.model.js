import mongoose from 'mongoose';

// Check if the model already exists before defining it
const TourBooking = mongoose.models.TourBooking || mongoose.model('TourBooking', new mongoose.Schema({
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
        unique: true,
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
}));

// Generate booking number before saving
TourBooking.schema.pre('save', async function (next) {
    if (!this.booking_number) {
        const count = await this.constructor.countDocuments();
        this.booking_number = `TB${Date.now()}${count}`;
    }
    next();
});

export default TourBooking;
 
