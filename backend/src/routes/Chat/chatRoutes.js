import express from 'express';
import {
    getUserConversations,
    getOrCreateConversation,
    getConversationMessages,
    sendMessage,
    markConversationAsRead,
    deleteMessage,
    getTotalUnreadCount
} from '../../controller/chat/chatController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Conversation routes
router.get('/conversations', getUserConversations); // Get all conversations
router.get('/conversations/:provider_id', getOrCreateConversation); // Get or create conversation with provider
router.get('/conversations/:conversation_id/messages', getConversationMessages); // Get messages in a conversation
router.put('/conversations/:conversation_id/read', markConversationAsRead); // Mark conversation as read

// Message routes
router.post('/conversations/:conversation_id/messages', sendMessage); // Send a message
router.delete('/messages/:message_id', deleteMessage); // Delete a message

// Unread count
router.get('/unread-count', getTotalUnreadCount); // Get total unread count

export default router;

