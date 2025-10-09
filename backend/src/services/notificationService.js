import Notification from '../models/Notification/Notification.model.js';
import User from '../models/Auth/User.Model.js';

/**
 * Notification Service
 * Handles creating and managing notifications for users
 */

/**
 * Create a notification for a specific user
 * @param {string} userId - User ID to send notification to
 * @param {string} type - Notification type
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {string} relatedId - Related booking/service ID (optional)
 * @param {object} metadata - Additional metadata (optional)
 * @returns {Promise<object>} Created notification
 */
export const createNotification = async (userId, type, title, message, relatedId = null, metadata = {}) => {
  try {
    const notification = new Notification({
      user_id: userId,
      type,
      title,
      message,
      booking_id: relatedId,
      metadata
    });
    
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Create notifications for all tourists when a provider adds a new service
 * @param {string} providerId - Provider ID who added the service
 * @param {string} serviceType - Type of service (food, event, tour, hotel)
 * @param {string} serviceName - Name of the service
 * @param {string} serviceId - Service ID
 * @param {object} serviceData - Additional service data
 * @returns {Promise<Array>} Array of created notifications
 */
export const notifyTouristsAboutNewService = async (providerId, serviceType, serviceName, serviceId, serviceData = {}) => {
  try {
    // Get provider information
    const provider = await User.findById(providerId).select('name business_name hotel_name organization_name primary_role');
    if (!provider) {
      console.error('Provider not found for notification:', providerId);
      return [];
    }

    // Get all tourists (users with role 'tourist')
    const tourists = await User.find({ 
      $or: [
        { role: 'tourist' },
        { primary_role: 'tourist' }
      ]
    }).select('_id name email');

    if (tourists.length === 0) {
      console.log('No tourists found to notify about new service');
      return [];
    }

    // Get provider display name
    const providerName = provider.business_name || provider.hotel_name || provider.organization_name || provider.name;
    
    // Create notification data
    const title = `New ${serviceType.charAt(0).toUpperCase() + serviceType.slice(1)} Service Available!`;
    const message = `${providerName} has added a new ${serviceType} service: "${serviceName}". Check it out!`;
    
    // Create notifications for all tourists
    const notifications = [];
    for (const tourist of tourists) {
      try {
        const notification = await createNotification(
          tourist._id,
          'service_created',
          title,
          message,
          serviceId,
          {
            provider_id: providerId,
            provider_name: providerName,
            service_type: serviceType,
            service_name: serviceName,
            service_id: serviceId,
            ...serviceData
          }
        );
        notifications.push(notification);
      } catch (error) {
        console.error(`Failed to create notification for tourist ${tourist._id}:`, error);
      }
    }

    console.log(`Created ${notifications.length} notifications for new ${serviceType} service: ${serviceName}`);
    return notifications;
  } catch (error) {
    console.error('Error notifying tourists about new service:', error);
    return [];
  }
};

/**
 * Create notification for specific tourists based on preferences
 * @param {Array} touristIds - Array of tourist IDs to notify
 * @param {string} type - Notification type
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {string} relatedId - Related ID (optional)
 * @param {object} metadata - Additional metadata (optional)
 * @returns {Promise<Array>} Array of created notifications
 */
export const notifySpecificTourists = async (touristIds, type, title, message, relatedId = null, metadata = {}) => {
  try {
    const notifications = [];
    
    for (const touristId of touristIds) {
      try {
        const notification = await createNotification(
          touristId,
          type,
          title,
          message,
          relatedId,
          metadata
        );
        notifications.push(notification);
      } catch (error) {
        console.error(`Failed to create notification for tourist ${touristId}:`, error);
      }
    }

    return notifications;
  } catch (error) {
    console.error('Error notifying specific tourists:', error);
    return [];
  }
};

/**
 * Get unread notification count for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Unread notification count
 */
export const getUnreadNotificationCount = async (userId) => {
  try {
    const count = await Notification.countDocuments({
      user_id: userId,
      is_read: false
    });
    return count;
  } catch (error) {
    console.error('Error getting unread notification count:', error);
    return 0;
  }
};

/**
 * Mark notification as read
 * @param {string} notificationId - Notification ID
 * @param {string} userId - User ID (for security)
 * @returns {Promise<boolean>} Success status
 */
export const markNotificationAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user_id: userId },
      { 
        is_read: true,
        read_at: new Date()
      },
      { new: true }
    );
    
    return !!notification;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
};

/**
 * Mark all notifications as read for a user
 * @param {string} userId - User ID
 * @returns {Promise<number>} Number of notifications marked as read
 */
export const markAllNotificationsAsRead = async (userId) => {
  try {
    const result = await Notification.updateMany(
      { user_id: userId, is_read: false },
      { 
        is_read: true,
        read_at: new Date()
      }
    );
    
    return result.modifiedCount;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return 0;
  }
};
