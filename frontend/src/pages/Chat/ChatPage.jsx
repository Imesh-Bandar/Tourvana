import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ChatList from '../../components/Chat/ChatList';
import ChatWindow from '../../components/Chat/ChatWindow';
import socketService from '../../services/socketService';

const ChatPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);

    useEffect(() => {
        // Redirect if not authenticated
        if (!user) {
            navigate('/signin');
            return;
        }

        // Connect to socket
        const token = localStorage.getItem('token');
        if (token) {
            socketService.connect(token);
        }

        // Handle window resize
        const handleResize = () => {
            setIsMobileView(window.innerWidth < 768);
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            // Don't disconnect socket here - it might be used by other components
        };
    }, [user, navigate]);

    const handleSelectConversation = (conversation) => {
        setSelectedConversation(conversation);
    };

    const handleCloseChat = () => {
        setSelectedConversation(null);
    };

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="max-w-7xl mx-auto h-screen flex flex-col">
                {/* Header */}
                <div className="bg-white shadow-sm px-4 py-4">
                    <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
                </div>

                {/* Chat Interface */}
                <div className="flex-1 overflow-hidden">
                    <div className="h-full flex">
                        {/* Conversation List */}
                        {(!isMobileView || !selectedConversation) && (
                            <div className={`${isMobileView ? 'w-full' : 'w-1/3 border-r border-gray-200'} bg-white`}>
                                <ChatList
                                    onSelectConversation={handleSelectConversation}
                                    selectedConversationId={selectedConversation?._id}
                                />
                            </div>
                        )}

                        {/* Chat Window */}
                        {(!isMobileView || selectedConversation) && (
                            <div className={`${isMobileView ? 'w-full' : 'flex-1'}`}>
                                <ChatWindow
                                    conversation={selectedConversation}
                                    onClose={isMobileView ? handleCloseChat : null}
                                    currentUserId={user.id}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;

