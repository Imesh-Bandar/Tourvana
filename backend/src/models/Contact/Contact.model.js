import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    contactType: {
        type: String,
        required: true,
        enum: ['general', 'support', 'feedback', 'bug_report', 'feature_request', 'business', 'partnership', 'other'],
        default: 'general'
    },
    status: {
        type: String,
        enum: ['new', 'in_progress', 'resolved', 'closed'],
        default: 'new'
    },
    admin_notes: {
        type: String,
        trim: true
    },
    updated_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

const Contact = mongoose.model('Contact', contactSchema);

export default Contact;
