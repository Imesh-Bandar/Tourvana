import { io } from 'socket.io-client';

class SocketService {
    constructor() {
        this.socket = null;
        this.connected = false;
        this.messageHandlers = [];
        this.notificationHandlers = [];
        this.typingHandlers = [];
    }

    /**
     * Initialize socket connection
     */
    connect(token) {
        if (this.socket?.connected) {
            return this.socket;
        }

        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085';

        this.socket = io(API_URL, {
            auth: {
                token: token
            },
            transports: ['websocket', 'polling'],
            path: '/socket.io/',
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        this.socket.on('connect', () => {
            console.log('Socket connected');
            this.connected = true;
        });

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected');
            this.connected = false;
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
            this.connected = false;
        });

        // Listen for new messages
        this.socket.on('new_message', (message) => {
            this.messageHandlers.forEach(handler => handler(message));
        });

        // Listen for new notifications
        this.socket.on('new_notification', (notification) => {
            this.notificationHandlers.forEach(handler => handler(notification));
        });

        // Listen for typing events
        this.socket.on('user_typing', (data) => {
            this.typingHandlers.forEach(handler => handler({ ...data, typing: true }));
        });

        this.socket.on('user_stopped_typing', (data) => {
            this.typingHandlers.forEach(handler => handler({ ...data, typing: false }));
        });

        this.socket.on('error', (error) => {
            console.error('Socket error:', error);
        });

        return this.socket;
    }

    /**
     * Disconnect socket
     */
    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.connected = false;
        }
    }

    /**
     * Join a conversation room
     */
    joinConversation(conversationId) {
        if (this.socket?.connected) {
            this.socket.emit('join_conversation', conversationId);
        }
    }

    /**
     * Leave a conversation room
     */
    leaveConversation(conversationId) {
        if (this.socket?.connected) {
            this.socket.emit('leave_conversation', conversationId);
        }
    }

    /**
     * Send a message
     */
    sendMessage(conversationId, content, messageType = 'text', attachments = []) {
        if (this.socket?.connected) {
            this.socket.emit('send_message', {
                conversationId,
                content,
                messageType,
                attachments
            });
        }
    }

    /**
     * Send typing indicator
     */
    startTyping(conversationId) {
        if (this.socket?.connected) {
            this.socket.emit('typing_start', conversationId);
        }
    }

    /**
     * Stop typing indicator
     */
    stopTyping(conversationId) {
        if (this.socket?.connected) {
            this.socket.emit('typing_stop', conversationId);
        }
    }

    /**
     * Mark messages as read
     */
    markAsRead(conversationId) {
        if (this.socket?.connected) {
            this.socket.emit('mark_read', { conversationId });
        }
    }

    /**
     * Register a message handler
     */
    onMessage(handler) {
        this.messageHandlers.push(handler);
        return () => {
            this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
        };
    }

    /**
     * Register a notification handler
     */
    onNotification(handler) {
        this.notificationHandlers.push(handler);
        return () => {
            this.notificationHandlers = this.notificationHandlers.filter(h => h !== handler);
        };
    }

    /**
     * Register a typing handler
     */
    onTyping(handler) {
        this.typingHandlers.push(handler);
        return () => {
            this.typingHandlers = this.typingHandlers.filter(h => h !== handler);
        };
    }

    /**
     * Check if connected
     */
    isConnected() {
        return this.connected && this.socket?.connected;
    }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;

