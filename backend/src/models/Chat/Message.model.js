import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    // Conversation this message belongs to
    conversation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversation',
        required: [true, 'Conversation ID is required']
    },

    // Sender information
    sender_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Sender ID is required']
    },

    // Message content
    content: {
        type: String,
        required: [true, 'Message content is required'],
        trim: true,
        maxlength: [5000, 'Message cannot exceed 5000 characters']
    },

    // Message type
    message_type: {
        type: String,
        enum: ['text', 'image', 'file', 'booking_inquiry', 'system'],
        default: 'text'
    },

    // Attachments (for images or files)
    attachments: [{
        file_url: String,
        file_name: String,
        file_type: String,
        file_size: Number
    }],

    // Related entities (optional)
    related_booking: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'related_booking_type'
    },

    related_booking_type: {
        type: String,
        enum: ['ProviderBooking', 'EventBooking', 'FoodOrder', 'HotelBooking', 'TourGuideBooking']
    },

    related_service: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'related_service_type'
    },

    related_service_type: {
        type: String,
        enum: ['FoodItem', 'FoodPackage', 'Event', 'Room', 'RoomPackage', 'TripPackage']
    },

    // Read receipts
    read_by: [{
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        read_at: {
            type: Date,
            default: Date.now
        }
    }],

    // Message status
    is_deleted: {
        type: Boolean,
        default: false
    },

    deleted_at: Date,

    // Edit history
    is_edited: {
        type: Boolean,
        default: false
    },

    edited_at: Date
}, {
    timestamps: true
});

// Indexes for better query performance
messageSchema.index({ conversation_id: 1, createdAt: -1 });
messageSchema.index({ sender_id: 1 });
messageSchema.index({ is_deleted: 1 });

// Method to mark as read by a user
messageSchema.methods.markAsRead = async function (userId) {
    if (!this.read_by.some(r => r.user_id.toString() === userId.toString())) {
        this.read_by.push({ user_id: userId, read_at: new Date() });
        await this.save();
    }
};

// Pre-save hook to update conversation's last_message
messageSchema.post('save', async function () {
    if (!this.is_deleted) {
        const Conversation = mongoose.model('Conversation');
        await Conversation.findByIdAndUpdate(this.conversation_id, {
            last_message: {
                content: this.content,
                sender_id: this.sender_id,
                sent_at: this.createdAt
            }
        });
    }
});

const Message = mongoose.model('Message', messageSchema);

export default Message;

