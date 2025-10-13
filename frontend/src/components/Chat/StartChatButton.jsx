import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChatBubbleLeftIcon } from '@heroicons/react/24/outline';
import chatService from '../../services/chatService';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

/**
 * Button to start a chat with a provider
 * Can be used on provider profile pages or service cards
 */
const StartChatButton = ({ providerId, providerName, className = '', variant = 'default' }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = React.useState(false);

    const handleStartChat = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            setLoading(true);

            // Check if user is logged in
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Please login to start a chat');
                navigate('/signin');
                return;
            }

            // Get or create conversation with provider
            const response = await chatService.getOrCreateConversation(providerId);

            if (response.success) {
                // Navigate to chat page with the conversation
                navigate('/chat');
                toast.success(`Chat with ${providerName || 'provider'} started`);
            } else {
                toast.error('Failed to start chat');
            }
        } catch (error) {
            console.error('Error starting chat:', error);
            toast.error('Failed to start chat. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Default variant - full button
    if (variant === 'default') {
        return (
            <button
                onClick={handleStartChat}
                disabled={loading}
                className={`inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors ${className}`}
            >
                <ChatBubbleLeftIcon className="w-5 h-5 mr-2" />
                {loading ? 'Starting...' : 'Chat with Provider'}
            </button>
        );
    }

    // Icon variant - just icon in a circle
    if (variant === 'icon') {
        return (
            <button
                onClick={handleStartChat}
                disabled={loading}
                title="Chat with provider"
                className={`p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors ${className}`}
            >
                <ChatBubbleLeftIcon className="w-5 h-5" />
            </button>
        );
    }

    // Outline variant - outlined button
    if (variant === 'outline') {
        return (
            <button
                onClick={handleStartChat}
                disabled={loading}
                className={`inline-flex items-center justify-center px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 disabled:border-gray-300 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors ${className}`}
            >
                <ChatBubbleLeftIcon className="w-5 h-5 mr-2" />
                {loading ? 'Starting...' : 'Message'}
            </button>
        );
    }

    return null;
};

export default StartChatButton;

