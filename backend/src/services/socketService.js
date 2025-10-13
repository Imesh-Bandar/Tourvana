import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import Message from '../models/Chat/Message.model.js';
import Conversation from '../models/Chat/Conversation.model.js';
import { createNotification } from './notificationService.js';

let io;

/**
 * Initialize Socket.IO server
 */
export const initializeSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
            credentials: true
        }
    });

    // Middleware to authenticate socket connections
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');

            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            socket.userRole = decoded.role;
            next();
        } catch (error) {
            console.error('Socket authentication error:', error);
            next(new Error('Authentication error'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.userId}`);

        // Join user's personal room for notifications
        socket.join(`user:${socket.userId}`);

        // Join a conversation room
        socket.on('join_conversation', async (conversationId) => {
            try {
                // Verify user has access to this conversation
                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    'participants.user_id': socket.userId
                });

                if (conversation) {
                    socket.join(`conversation:${conversationId}`);
                    console.log(`User ${socket.userId} joined conversation ${conversationId}`);

                    // Emit join confirmation
                    socket.emit('conversation_joined', { conversationId });
                } else {
                    socket.emit('error', { message: 'Access denied to this conversation' });
                }
            } catch (error) {
                console.error('Error joining conversation:', error);
                socket.emit('error', { message: 'Failed to join conversation' });
            }
        });

        // Leave a conversation room
        socket.on('leave_conversation', (conversationId) => {
            socket.leave(`conversation:${conversationId}`);
            console.log(`User ${socket.userId} left conversation ${conversationId}`);
        });

        // Send a message
        socket.on('send_message', async (data) => {
            try {
                const { conversationId, content, messageType = 'text', attachments = [] } = data;

                // Verify user has access to this conversation
                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    'participants.user_id': socket.userId
                });

                if (!conversation) {
                    socket.emit('error', { message: 'Access denied to this conversation' });
                    return;
                }

                // Create message
                const message = await Message.create({
                    conversation_id: conversationId,
                    sender_id: socket.userId,
                    content: content.trim(),
                    message_type: messageType,
                    attachments
                });

                // Populate sender info
                await message.populate('sender_id', 'name profile_picture business_name hotel_name organization_name');

                // Broadcast message to all users in the conversation
                io.to(`conversation:${conversationId}`).emit('new_message', message);

                // Send notifications to other participants
                const recipients = conversation.participants.filter(
                    p => p.user_id.toString() !== socket.userId.toString()
                );

                for (const recipient of recipients) {
                    // Send notification
                    await createNotification(
                        recipient.user_id,
                        'system',
                        'New Message',
                        `You have a new message`,
                        conversationId,
                        {
                            conversation_id: conversationId,
                            message_preview: content.substring(0, 100)
                        }
                    );

                    // Emit real-time notification
                    io.to(`user:${recipient.user_id}`).emit('new_notification', {
                        type: 'message',
                        conversationId,
                        message: 'You have a new message'
                    });
                }

            } catch (error) {
                console.error('Error sending message via socket:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Typing indicator
        socket.on('typing_start', (conversationId) => {
            socket.to(`conversation:${conversationId}`).emit('user_typing', {
                userId: socket.userId,
                conversationId
            });
        });

        socket.on('typing_stop', (conversationId) => {
            socket.to(`conversation:${conversationId}`).emit('user_stopped_typing', {
                userId: socket.userId,
                conversationId
            });
        });

        // Mark messages as read
        socket.on('mark_read', async (data) => {
            try {
                const { conversationId } = data;

                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    'participants.user_id': socket.userId
                });

                if (conversation) {
                    const participant = conversation.participants.find(
                        p => p.user_id.toString() === socket.userId.toString()
                    );

                    if (participant) {
                        participant.last_read = new Date();
                        await conversation.save();

                        // Notify other participants that messages were read
                        socket.to(`conversation:${conversationId}`).emit('messages_read', {
                            userId: socket.userId,
                            conversationId,
                            readAt: participant.last_read
                        });
                    }
                }
            } catch (error) {
                console.error('Error marking messages as read:', error);
            }
        });

        // Handle disconnect
        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.userId}`);
        });
    });

    return io;
};

/**
 * Get Socket.IO instance
 */
export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};

/**
 * Emit notification to specific user
 */
export const emitNotificationToUser = (userId, notification) => {
    if (io) {
        io.to(`user:${userId}`).emit('new_notification', notification);
    }
};

/**
 * Emit message to conversation
 */
export const emitMessageToConversation = (conversationId, message) => {
    if (io) {
        io.to(`conversation:${conversationId}`).emit('new_message', message);
    }
};

