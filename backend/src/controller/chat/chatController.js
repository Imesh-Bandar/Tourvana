import Conversation from '../../models/Chat/Conversation.model.js';
import Message from '../../models/Chat/Message.model.js';
import User from '../../models/Auth/User.Model.js';
import { createNotification } from '../../services/notificationService.js';

/**
 * Get all conversations for the logged-in user
 */
export const getUserConversations = async (req, res) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 20 } = req.query;

        // Find conversations where user is a participant
        const conversations = await Conversation.find({
            'participants.user_id': userId,
            is_active: true,
            _id: { $nin: req.query.archived ? [] : [] } // Filter archived if needed
        })
            .populate('participants.user_id', 'name email profile_picture business_name hotel_name organization_name')
            .populate('last_message.sender_id', 'name')
            .sort({ 'last_message.sent_at': -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        // Get unread count for each conversation
        const conversationsWithUnread = await Promise.all(
            conversations.map(async (conv) => {
                const unreadCount = await conv.getUnreadCount(userId);
                return {
                    ...conv.toObject(),
                    unread_count: unreadCount
                };
            })
        );

        const totalCount = await Conversation.countDocuments({
            'participants.user_id': userId,
            is_active: true
        });

        res.status(200).json({
            success: true,
            data: conversationsWithUnread,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalCount / limit),
                totalCount,
                pageSize: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch conversations',
            error: error.message
        });
    }
};

/**
 * Get or create a conversation with a provider
 */
export const getOrCreateConversation = async (req, res) => {
    try {
        const userId = req.user.id;
        const { provider_id } = req.params;

        // Get user and provider info
        const user = await User.findById(userId);
        const provider = await User.findById(provider_id);

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        // Determine user types
        const userType = user.primary_role || user.role;
        const providerType = provider.primary_role || provider.role;

        // Find or create conversation
        const conversation = await Conversation.findOrCreate(
            userId,
            provider_id,
            userType,
            providerType
        );

        // Populate the conversation
        await conversation.populate('participants.user_id', 'name email profile_picture business_name hotel_name organization_name');

        res.status(200).json({
            success: true,
            data: conversation
        });
    } catch (error) {
        console.error('Error getting/creating conversation:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get/create conversation',
            error: error.message
        });
    }
};

/**
 * Get messages for a specific conversation
 */
export const getConversationMessages = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversation_id } = req.params;
        const { page = 1, limit = 50 } = req.query;

        // Verify user is part of this conversation
        const conversation = await Conversation.findOne({
            _id: conversation_id,
            'participants.user_id': userId
        });

        if (!conversation) {
            return res.status(403).json({
                success: false,
                message: 'You do not have access to this conversation'
            });
        }

        // Get messages
        const messages = await Message.find({
            conversation_id,
            is_deleted: false
        })
            .populate('sender_id', 'name profile_picture business_name hotel_name organization_name')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        // Mark messages as read
        const participant = conversation.participants.find(
            p => p.user_id.toString() === userId.toString()
        );
        if (participant) {
            participant.last_read = new Date();
            await conversation.save();
        }

        const totalCount = await Message.countDocuments({
            conversation_id,
            is_deleted: false
        });

        res.status(200).json({
            success: true,
            data: messages.reverse(), // Return in chronological order
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(totalCount / limit),
                totalCount,
                pageSize: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch messages',
            error: error.message
        });
    }
};

/**
 * Send a message
 */
export const sendMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversation_id } = req.params;
        const { content, message_type = 'text', attachments = [] } = req.body;

        if (!content || content.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Message content is required'
            });
        }

        // Verify user is part of this conversation
        const conversation = await Conversation.findOne({
            _id: conversation_id,
            'participants.user_id': userId
        });

        if (!conversation) {
            return res.status(403).json({
                success: false,
                message: 'You do not have access to this conversation'
            });
        }

        // Create message
        const message = await Message.create({
            conversation_id,
            sender_id: userId,
            content: content.trim(),
            message_type,
            attachments
        });

        // Populate sender info
        await message.populate('sender_id', 'name profile_picture business_name hotel_name organization_name');

        // Get recipient(s) and send notifications
        const recipients = conversation.participants.filter(
            p => p.user_id.toString() !== userId.toString()
        );

        for (const recipient of recipients) {
            await createNotification(
                recipient.user_id,
                'system',
                'New Message',
                `You have a new message from ${req.user.name || 'a user'}`,
                conversation_id,
                {
                    conversation_id,
                    message_preview: content.substring(0, 100)
                }
            );
        }

        res.status(201).json({
            success: true,
            data: message,
            message: 'Message sent successfully'
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message',
            error: error.message
        });
    }
};

/**
 * Mark conversation as read
 */
export const markConversationAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const { conversation_id } = req.params;

        const conversation = await Conversation.findOne({
            _id: conversation_id,
            'participants.user_id': userId
        });

        if (!conversation) {
            return res.status(403).json({
                success: false,
                message: 'You do not have access to this conversation'
            });
        }

        const participant = conversation.participants.find(
            p => p.user_id.toString() === userId.toString()
        );

        if (participant) {
            participant.last_read = new Date();
            await conversation.save();
        }

        res.status(200).json({
            success: true,
            message: 'Conversation marked as read'
        });
    } catch (error) {
        console.error('Error marking conversation as read:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to mark conversation as read',
            error: error.message
        });
    }
};

/**
 * Delete a message (soft delete)
 */
export const deleteMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const { message_id } = req.params;

        const message = await Message.findById(message_id);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        // Only sender can delete their own message
        if (message.sender_id.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own messages'
            });
        }

        message.is_deleted = true;
        message.deleted_at = new Date();
        await message.save();

        res.status(200).json({
            success: true,
            message: 'Message deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete message',
            error: error.message
        });
    }
};

/**
 * Get total unread message count across all conversations
 */
export const getTotalUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;

        // Get all conversations for user
        const conversations = await Conversation.find({
            'participants.user_id': userId,
            is_active: true
        });

        // Calculate total unread count
        let totalUnread = 0;
        for (const conv of conversations) {
            const unreadCount = await conv.getUnreadCount(userId);
            totalUnread += unreadCount;
        }

        res.status(200).json({
            success: true,
            count: totalUnread
        });
    } catch (error) {
        console.error('Error getting unread count:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get unread count',
            error: error.message
        });
    }
};

