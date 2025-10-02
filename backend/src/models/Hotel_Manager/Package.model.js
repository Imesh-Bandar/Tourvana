import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema({
    hotel_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    room_types: [{
        type: String,
        required: true
    }],
    duration: {
        type: Number,
        required: true
    },
    inclusions: [{
        type: String
    }],
    exclusions: [{
        type: String
    }],
    max_guests: {
        type: Number,
        required: true
    },
    images: [{
        type: String
    }],
    is_active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Package = mongoose.model('Package', packageSchema);

export default Package;
