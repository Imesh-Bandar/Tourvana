import api from './api';

/**
 * Chat API Service
 * Uses relative paths - the base URL is handled by api.js
 */
const chatService = {
    /**
     * Get all conversations for the current user
     */
    async getConversations(page = 1, limit = 20) {
        try {
            const response = await api.get('/chat/conversations', {
                params: { page, limit }
            });
            return response;
        } catch (error) {
            console.error('Error fetching conversations:', error);
            throw error;
        }
    },

    /**
     * Get or create a conversation with a provider
     */
    async getOrCreateConversation(providerId) {
        try {
            const response = await api.get(`/chat/conversations/${providerId}`);
            return response;
        } catch (error) {
            console.error('Error getting/creating conversation:', error);
            throw error;
        }
    },

    /**
     * Get messages for a conversation
     */
    async getMessages(conversationId, page = 1, limit = 50) {
        try {
            const response = await api.get(
                `/chat/conversations/${conversationId}/messages`,
                {
                    params: { page, limit }
                }
            );
            return response;
        } catch (error) {
            console.error('Error fetching messages:', error);
            throw error;
        }
    },

    /**
     * Send a message (via HTTP, not Socket.io)
     */
    async sendMessage(conversationId, content, messageType = 'text', attachments = []) {
        try {
            const response = await api.post(
                `/chat/conversations/${conversationId}/messages`,
                {
                    content,
                    message_type: messageType,
                    attachments
                }
            );
            return response;
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    },

    /**
     * Mark conversation as read
     */
    async markAsRead(conversationId) {
        try {
            const response = await api.put(
                `/chat/conversations/${conversationId}/read`
            );
            return response;
        } catch (error) {
            console.error('Error marking conversation as read:', error);
            throw error;
        }
    },

    /**
     * Delete a message
     */
    async deleteMessage(messageId) {
        try {
            const response = await api.delete(`/chat/messages/${messageId}`);
            return response;
        } catch (error) {
            console.error('Error deleting message:', error);
            throw error;
        }
    },

    /**
     * Get total unread message count
     */
    async getUnreadCount() {
        try {
            const response = await api.get('/chat/unread-count');
            return response;
        } catch (error) {
            console.error('Error fetching unread count:', error);
            throw error;
        }
    }
};

export default chatService;

