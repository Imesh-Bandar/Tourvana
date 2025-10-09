import React, { useEffect, useState } from 'react';
import chatService from '../../services/chatService';
import socketService from '../../services/socketService';
import { useAuth } from '../../context/AuthContext';

const ChatList = ({ onSelectConversation, selectedConversationId }) => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadConversations();

        // Listen for new messages via socket
        const unsubscribe = socketService.onMessage((message) => {
            // Update conversation list when new message arrives
            setConversations(prev => {
                const updated = prev.map(conv => {
                    if (conv._id === message.conversation_id) {
                        return {
                            ...conv,
                            last_message: {
                                content: message.content,
                                sender_id: message.sender_id,
                                sent_at: message.createdAt
                            },
                            unread_count: conv._id === selectedConversationId ? conv.unread_count : (conv.unread_count || 0) + 1
                        };
                    }
                    return conv;
                });

                // Sort by last message time
                return updated.sort((a, b) =>
                    new Date(b.last_message?.sent_at) - new Date(a.last_message?.sent_at)
                );
            });
        });

        return () => {
            unsubscribe();
        };
    }, [selectedConversationId]);

    const loadConversations = async () => {
        try {
            setLoading(true);
            const response = await chatService.getConversations();
            // Response structure: { success, data, pagination }
            setConversations(response?.data || []);
            setError(null);
        } catch (err) {
            console.error('Error loading conversations:', err);
            setError('Failed to load conversations. Please check if backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const getParticipantName = (conversation, currentUserId) => {
        const otherParticipant = conversation.participants.find(
            p => p.user_id._id !== currentUserId
        );

        if (!otherParticipant) return 'Unknown';

        const user = otherParticipant.user_id;
        return user.business_name || user.hotel_name || user.organization_name || user.name || 'User';
    };

    const getParticipantAvatar = (conversation, currentUserId) => {
        const otherParticipant = conversation.participants.find(
            p => p.user_id._id !== currentUserId
        );

        return otherParticipant?.user_id?.profile_picture || null;
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';

        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 text-center">
                <p className="text-red-600">{error}</p>
                <button
                    onClick={loadConversations}
                    className="mt-2 text-blue-600 hover:underline"
                >
                    Try again
                </button>
            </div>
        );
    }

    if (conversations.length === 0) {
        return (
            <div className="p-4 text-center text-gray-500">
                <p>No conversations yet</p>
                <p className="text-sm mt-2">Start a chat with a provider!</p>
            </div>
        );
    }

    return (
        <div className="overflow-y-auto h-full">
            {conversations.map((conversation) => (
                <div
                    key={conversation._id}
                    onClick={() => onSelectConversation(conversation)}
                    className={`p-4 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors ${selectedConversationId === conversation._id ? 'bg-blue-50' : ''
                        }`}
                >
                    <div className="flex items-start space-x-3">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            {getParticipantAvatar(conversation, user?.id) ? (
                                <img
                                    src={getParticipantAvatar(conversation, user?.id)}
                                    alt="Avatar"
                                    className="w-12 h-12 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold">
                                    {getParticipantName(conversation, user?.id).charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-gray-900 truncate">
                                    {getParticipantName(conversation, user?.id)}
                                </h3>
                                <span className="text-xs text-gray-500">
                                    {formatTime(conversation.last_message?.sent_at)}
                                </span>
                            </div>

                            <div className="flex items-center justify-between mt-1">
                                <p className="text-sm text-gray-600 truncate">
                                    {conversation.last_message?.content || 'No messages yet'}
                                </p>
                                {conversation.unread_count > 0 && (
                                    <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-blue-600 rounded-full">
                                        {conversation.unread_count}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ChatList;

