import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
    // Participants in the conversation
    participants: [{
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        user_type: {
            type: String,
            enum: ['tourist', 'food_provider', 'hotel_manager', 'tour_guide', 'event_manager'],
            required: true
        },
        // Last time this user read the conversation
        last_read: {
            type: Date,
            default: Date.now
        }
    }],

    // Type of conversation (direct message between tourist and provider)
    type: {
        type: String,
        enum: ['direct', 'support'],
        default: 'direct'
    },

    // Last message in the conversation (for quick preview)
    last_message: {
        content: String,
        sender_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        sent_at: Date
    },

    // Related booking or service (optional)
    related_booking: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'related_booking_type'
    },

    related_booking_type: {
        type: String,
        enum: ['ProviderBooking', 'EventBooking', 'FoodOrder', 'HotelBooking', 'TourGuideBooking']
    },

    // Conversation status
    is_active: {
        type: Boolean,
        default: true
    },

    // Archive status per user
    archived_by: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, {
    timestamps: true
});

// Indexes for better query performance
conversationSchema.index({ 'participants.user_id': 1 });
conversationSchema.index({ 'last_message.sent_at': -1 });
conversationSchema.index({ is_active: 1 });

// Method to get unread count for a user
conversationSchema.methods.getUnreadCount = async function (userId) {
    const Message = mongoose.model('Message');
    const participant = this.participants.find(p => p.user_id.toString() === userId.toString());

    if (!participant) return 0;

    const count = await Message.countDocuments({
        conversation_id: this._id,
        sender_id: { $ne: userId },
        created_at: { $gt: participant.last_read }
    });

    return count;
};

// Static method to find or create conversation between two users
conversationSchema.statics.findOrCreate = async function (user1Id, user2Id, user1Type, user2Type) {
    // Try to find existing conversation
    let conversation = await this.findOne({
        'participants.user_id': { $all: [user1Id, user2Id] },
        type: 'direct'
    });

    if (!conversation) {
        // Create new conversation
        conversation = await this.create({
            participants: [
                { user_id: user1Id, user_type: user1Type },
                { user_id: user2Id, user_type: user2Type }
            ],
            type: 'direct'
        });
    }

    return conversation;
};

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;

