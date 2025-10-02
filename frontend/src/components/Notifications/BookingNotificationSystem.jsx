import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
  BellIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

/**
 * Booking Notification System Component
 * 
 * Features:
 * - Real-time booking notifications
 * - Toast notifications for immediate feedback
 * - Notification history and management
 * - Different notification types and priorities
 * - Auto-dismiss and manual dismiss options
 * - Sound notifications (optional)
 */
const BookingNotificationSystem = ({ 
  onNotificationClick,
  enableSound = false,
  autoRefreshInterval = 30000 // 30 seconds
}) => {
  const { user } = useContext(AuthContext);
  
  // State management
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);

  // Notification types configuration
  const notificationTypes = {
    booking_request: {
      icon: ClockIcon,
      color: 'blue',
      title: 'New Booking Request',
      priority: 'high',
      sound: enableSound
    },
    booking_approved: {
      icon: CheckCircleIcon,
      color: 'green',
      title: 'Booking Approved',
      priority: 'medium',
      sound: enableSound
    },
    booking_rejected: {
      icon: XCircleIcon,
      color: 'red',
      title: 'Booking Rejected',
      priority: 'medium',
      sound: enableSound
    },
    booking_cancelled: {
      icon: ExclamationTriangleIcon,
      color: 'yellow',
      title: 'Booking Cancelled',
      priority: 'medium',
      sound: enableSound
    },
    booking_completed: {
      icon: CheckCircleIcon,
      color: 'blue',
      title: 'Booking Completed',
      priority: 'low',
      sound: false
    },
    booking_reminder: {
      icon: ClockIcon,
      color: 'purple',
      title: 'Booking Reminder',
      priority: 'medium',
      sound: enableSound
    },
    payment_received: {
      icon: CheckCircleIcon,
      color: 'green',
      title: 'Payment Received',
      priority: 'medium',
      sound: enableSound
    }
  };

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Mock API call - replace with actual API
      const mockNotifications = [
        {
          id: '1',
          type: 'booking_request',
          title: 'New Booking Request',
          message: 'You have received a new booking request from John Doe for tomorrow.',
          booking_id: 'BK12345678',
          created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
          read: false,
          metadata: {
            customer_name: 'John Doe',
            booking_date: '2024-01-15',
            service_type: 'tour_guide'
          }
        },
        {
          id: '2',
          type: 'booking_approved',
          title: 'Booking Approved',
          message: 'Your booking with Sarah\'s Tours has been approved!',
          booking_id: 'BK87654321',
          created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
          read: false,
          metadata: {
            provider_name: 'Sarah\'s Tours',
            booking_date: '2024-01-20',
            final_price: 150
          }
        }
      ];
      
      setNotifications(mockNotifications);
      setUnreadCount(mockNotifications.filter(n => !n.read).length);
      
      // Show toast notifications for new unread notifications
      mockNotifications
        .filter(n => !n.read && isRecentNotification(n.created_at))
        .forEach(notification => {
          showToastNotification(notification);
        });
        
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user, enableSound]);

  // Check if notification is recent (within last 2 minutes)
  const isRecentNotification = (createdAt) => {
    const notificationTime = new Date(createdAt);
    const now = new Date();
    const diffMinutes = (now - notificationTime) / (1000 * 60);
    return diffMinutes <= 2;
  };

  // Show toast notification
  const showToastNotification = (notification) => {
    const config = notificationTypes[notification.type] || notificationTypes.booking_request;
    
    // Play sound if enabled
    if (config.sound && enableSound) {
      playNotificationSound();
    }
    
    // Show toast based on type
    const toastOptions = {
      duration: config.priority === 'high' ? 6000 : 4000,
      position: 'top-right'
    };
    
    switch (config.color) {
      case 'green':
        toast.success(notification.message, toastOptions);
        break;
      case 'red':
        toast.error(notification.message, toastOptions);
        break;
      case 'yellow':
        toast(notification.message, {
          ...toastOptions,
          icon: '⚠️'
        });
        break;
      default:
        toast(notification.message, {
          ...toastOptions,
          icon: '🔔'
        });
    }
  };

  // Play notification sound
  const playNotificationSound = () => {
    try {
      const audio = new Audio('/notification-sound.mp3'); // Add sound file to public folder
      audio.volume = 0.3;
      audio.play().catch(e => console.log('Could not play notification sound:', e));
    } catch (error) {
      console.log('Notification sound not available:', error);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      // Mock API call - replace with actual API
      setNotifications(prev => 
        prev.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      
      setUnreadCount(prev => Math.max(0, prev - 1));
      
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      // Mock API call - replace with actual API
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
      
      setUnreadCount(0);
      
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    try {
      // Mock API call - replace with actual API
      setNotifications(prev => 
        prev.filter(n => n.id !== notificationId)
      );
      
      // Update unread count if deleted notification was unread
      const deletedNotification = notifications.find(n => n.id === notificationId);
      if (deletedNotification && !deletedNotification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  // Handle notification click
  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
    
    setShowNotifications(false);
  };

  // Format time ago
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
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

  // Set up auto-refresh
  useEffect(() => {
    if (!user) return;
    
    // Initial fetch
    fetchNotifications();
    
    // Set up interval for auto-refresh
    const interval = setInterval(fetchNotifications, autoRefreshInterval);
    
    return () => clearInterval(interval);
  }, [user, fetchNotifications, autoRefreshInterval]);

  // Handle click outside to close notifications
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showNotifications && !event.target.closest('.notification-dropdown')) {
        setShowNotifications(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  if (!user) return null;

  return (
    <div className="relative notification-dropdown">
      {/* Notification Bell */}
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        title="Notifications"
      >
        <BellIcon className="w-6 h-6" />
        
        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
        
        {/* Loading Indicator */}
        {loading && (
          <div className="absolute -top-1 -right-1 w-3 h-3">
            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-orange-500"></div>
          </div>
        )}
      </button>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setShowNotifications(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <BellIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {notifications.map((notification) => {
                  const config = notificationTypes[notification.type] || notificationTypes.booking_request;
                  const IconComponent = config.icon;
                  
                  return (
                    <div
                      key={notification.id}
                      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                        !notification.read ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start space-x-3">
                        {/* Icon */}
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                          config.color === 'blue' ? 'bg-blue-100' :
                          config.color === 'green' ? 'bg-green-100' :
                          config.color === 'red' ? 'bg-red-100' :
                          config.color === 'yellow' ? 'bg-yellow-100' :
                          config.color === 'purple' ? 'bg-purple-100' :
                          'bg-gray-100'
                        }`}>
                          <IconComponent className={`w-4 h-4 ${
                            config.color === 'blue' ? 'text-blue-600' :
                            config.color === 'green' ? 'text-green-600' :
                            config.color === 'red' ? 'text-red-600' :
                            config.color === 'yellow' ? 'text-yellow-600' :
                            config.color === 'purple' ? 'text-purple-600' :
                            'text-gray-600'
                          }`} />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {notification.title}
                            </p>
                            <div className="flex items-center space-x-2">
                              {!notification.read && (
                                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                <XMarkIcon className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-gray-500">
                              {formatTimeAgo(notification.created_at)}
                            </p>
                            
                            {notification.booking_id && (
                              <span className="text-xs text-gray-500 font-mono">
                                {notification.booking_id}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => {
                  setShowNotifications(false);
                  // Navigate to full notifications page if available
                }}
                className="w-full text-center text-sm text-orange-600 hover:text-orange-700 font-medium"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Hook for managing booking notifications
 */
export const useBookingNotifications = (enableSound = false) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Show success notification
  const showSuccess = (message, options = {}) => {
    toast.success(message, {
      duration: 4000,
      position: 'top-right',
      ...options
    });
    
    if (enableSound) {
      playNotificationSound();
    }
  };

  // Show error notification
  const showError = (message, options = {}) => {
    toast.error(message, {
      duration: 5000,
      position: 'top-right',
      ...options
    });
    
    if (enableSound) {
      playNotificationSound();
    }
  };

  // Show info notification
  const showInfo = (message, options = {}) => {
    toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: '🔔',
      ...options
    });
    
    if (enableSound) {
      playNotificationSound();
    }
  };

  // Show warning notification
  const showWarning = (message, options = {}) => {
    toast(message, {
      duration: 5000,
      position: 'top-right',
      icon: '⚠️',
      ...options
    });
    
    if (enableSound) {
      playNotificationSound();
    }
  };

  // Play notification sound
  const playNotificationSound = () => {
    try {
      const audio = new Audio('/notification-sound.mp3');
      audio.volume = 0.3;
      audio.play().catch(e => console.log('Could not play notification sound:', e));
    } catch (error) {
      console.log('Notification sound not available:', error);
    }
  };

  return {
    notifications,
    unreadCount,
    showSuccess,
    showError,
    showInfo,
    showWarning
  };
};

export default BookingNotificationSystem;