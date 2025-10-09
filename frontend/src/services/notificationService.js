import api from './api';

/**
 * Notification API Service
 * Uses relative paths - the base URL is handled by api.js
 */
const notificationService = {
    /**
     * Get all notifications for the current user
     */
    async getNotifications(page = 1, limit = 20, isRead = undefined) {
        try {
            const params = { page, limit };
            if (isRead !== undefined) {
                params.is_read = isRead;
            }

            const response = await api.get('/notifications', {
                params
            });
            return response;
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    },

    /**
     * Get unread notification count
     */
    async getUnreadCount() {
        try {
            const response = await api.get('/notifications/unread-count');
            return response;
        } catch (error) {
            console.error('Error fetching unread count:', error);
            throw error;
        }
    },

    /**
     * Mark a notification as read
     */
    async markAsRead(notificationId) {
        try {
            const response = await api.put(
                `/notifications/${notificationId}/read`
            );
            return response;
        } catch (error) {
            console.error('Error marking notification as read:', error);
            throw error;
        }
    },

    /**
     * Mark all notifications as read
     */
    async markAllAsRead() {
        try {
            const response = await api.put('/notifications/read-all');
            return response;
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            throw error;
        }
    },

    /**
     * Delete a notification
     */
    async deleteNotification(notificationId) {
        try {
            const response = await api.delete(`/notifications/${notificationId}`);
            return response;
        } catch (error) {
            console.error('Error deleting notification:', error);
            throw error;
        }
    }
};

export default notificationService;

