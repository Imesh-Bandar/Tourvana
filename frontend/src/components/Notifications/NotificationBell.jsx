import React, { useEffect, useState } from 'react';
import { BellIcon } from '@heroicons/react/24/outline';
import notificationService from '../../services/notificationService';
import socketService from '../../services/socketService';

const NotificationBell = ({ onClick }) => {
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        // Load initial count
        loadUnreadCount();

        // Listen for new notifications via socket
        const unsubscribe = socketService.onNotification(() => {
            loadUnreadCount();
        });

        return () => {
            unsubscribe();
        };
    }, []);

    const loadUnreadCount = async () => {
        try {
            const response = await notificationService.getUnreadCount();
            // Response structure: { success, count }
            setUnreadCount(response?.count || 0);
        } catch (err) {
            console.error('Error loading unread count:', err);
        }
    };

    return (
        <button
            onClick={onClick}
            className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full transition-colors"
            aria-label="Notifications"
        >
            <BellIcon className="w-6 h-6" />
            {unreadCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full min-w-[20px]">
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            )}
        </button>
    );
};

export default NotificationBell;

