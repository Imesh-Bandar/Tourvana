import React, { useEffect, useState, useRef } from 'react';
import { PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/24/outline';
import chatService from '../../services/chatService';
import socketService from '../../services/socketService';

const ChatWindow = ({ conversation, onClose, currentUserId }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [typingUsers, setTypingUsers] = useState(new Set());
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        if (conversation) {
            loadMessages();
            socketService.joinConversation(conversation._id);

            // Mark as read when opening conversation
            chatService.markAsRead(conversation._id).catch(console.error);
            socketService.markAsRead(conversation._id);

            // Listen for new messages from socket
            const unsubscribeMessage = socketService.onMessage((message) => {
                if (message.conversation_id === conversation._id) {
                    setMessages(prev => {
                        // Avoid duplicates - check both _id and temporary IDs
                        const isDuplicate = prev.some(m =>
                            m._id === message._id ||
                            (m.content === message.content && m.sender_id._id === message.sender_id._id)
                        );

                        if (isDuplicate) {
                            return prev;
                        }

                        return [...prev, message];
                    });

                    // Mark as read if it's from the other person
                    if (message.sender_id._id !== currentUserId) {
                        chatService.markAsRead(conversation._id).catch(console.error);
                        socketService.markAsRead(conversation._id);
                    }
                }
            });

            // Listen for typing indicators
            const unsubscribeTyping = socketService.onTyping((data) => {
                if (data.conversationId === conversation._id && data.userId !== currentUserId) {
                    setTypingUsers(prev => {
                        const updated = new Set(prev);
                        if (data.typing) {
                            updated.add(data.userId);
                        } else {
                            updated.delete(data.userId);
                        }
                        return updated;
                    });
                }
            });

            return () => {
                socketService.leaveConversation(conversation._id);
                unsubscribeMessage();
                unsubscribeTyping();
            };
        }
    }, [conversation, currentUserId]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const loadMessages = async () => {
        try {
            setLoading(true);
            const response = await chatService.getMessages(conversation._id);
            // Response structure: { success, data, pagination }
            setMessages(response?.data || []);
        } catch (err) {
            console.error('Error loading messages:', err);
        } finally {
            setLoading(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!newMessage.trim() || sending) return;

        const messageContent = newMessage.trim();

        try {
            setSending(true);
            socketService.stopTyping(conversation._id);

            // Clear input immediately for better UX
            setNewMessage('');

            // Save message to database via HTTP API
            const response = await chatService.sendMessage(conversation._id, messageContent);

            if (response.success) {
                // Add message to local state immediately
                const newMsg = response.data;
                setMessages(prev => [...prev, newMsg]);

                // Also send via Socket.io for real-time delivery to other user
                if (socketService.isConnected()) {
                    socketService.sendMessage(conversation._id, messageContent);
                }
            } else {
                throw new Error('Failed to send message');
            }
        } catch (err) {
            console.error('Error sending message:', err);
            // Restore message to input on error
            setNewMessage(messageContent);
            alert('Failed to send message. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);

        // Send typing indicator
        if (e.target.value.length > 0) {
            socketService.startTyping(conversation._id);

            // Clear previous timeout
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            // Stop typing after 2 seconds of no input
            typingTimeoutRef.current = setTimeout(() => {
                socketService.stopTyping(conversation._id);
            }, 2000);
        } else {
            socketService.stopTyping(conversation._id);
        }
    };

    const getOtherParticipant = () => {
        return conversation.participants.find(p => p.user_id._id !== currentUserId)?.user_id;
    };

    const getParticipantName = () => {
        const participant = getOtherParticipant();
        if (!participant) return 'User';
        return participant.business_name || participant.hotel_name || participant.organization_name || participant.name || 'User';
    };

    const formatMessageTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (!conversation) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-50">
                <p className="text-gray-500">Select a conversation to start chatting</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-white">
                <div className="flex items-center space-x-3">
                    {getOtherParticipant()?.profile_picture ? (
                        <img
                            src={getOtherParticipant().profile_picture}
                            alt="Avatar"
                            className="w-10 h-10 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                            {getParticipantName().charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <h2 className="font-semibold text-gray-900">{getParticipantName()}</h2>
                        {typingUsers.size > 0 && (
                            <p className="text-xs text-gray-500">Typing...</p>
                        )}
                    </div>
                </div>

                {onClose && (
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <XMarkIcon className="w-5 h-5 text-gray-600" />
                    </button>
                )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    messages.map((message) => {
                        const isOwnMessage = message.sender_id._id === currentUserId;

                        return (
                            <div
                                key={message._id}
                                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                                    <div
                                        className={`rounded-lg px-4 py-2 ${isOwnMessage
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-900 border border-gray-200'
                                            }`}
                                    >
                                        <p className="text-sm break-words">{message.content}</p>
                                        <p className={`text-xs mt-1 ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
                                            {formatMessageTime(message.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="px-4 py-3 border-t border-gray-200 bg-white">
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={handleTyping}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        disabled={sending}
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim() || sending}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                        title={sending ? "Sending..." : "Send message"}
                    >
                        {sending ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                            <PaperAirplaneIcon className="w-5 h-5" />
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatWindow;

