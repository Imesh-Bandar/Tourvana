/**
 * Notification Helper Utility
 * 
 * This module provides helper functions for creating and sending notifications
 * to users in the system. It's used primarily for:
 * - Booking request notifications to providers
 * - Booking status update notifications to tourists
 * - System notifications
 * 
 * Usage:
 * - Call createBookingNotification() when a tourist creates a new booking
 * - Call updateBookingStatusNotification() when booking status changes
 */

import Notification from '../models/Notification/Notification.model.js';

/**
 * Create a notification for a new booking request sent to provider
 * 
 * @param {Object} params - Notification parameters
 * @param {string} params.provider_id - Provider's user ID
 * @param {string} params.tourist_id - Tourist's user ID
 * @param {string} params.tourist_name - Tourist's name
 * @param {string} params.booking_id - Booking ID
 * @param {string} params.booking_type - Type of booking (food, event, hotel, tour)
 * @param {number} params.total_amount - Total booking amount
 * @param {string} params.service_name - Name of the service/item booked
 * @returns {Promise<Object>} Created notification
 */
export const createBookingNotification = async ({
  provider_id,
  tourist_id,
  tourist_name,
  booking_id,
  booking_type,
  total_amount,
  service_name
}) => {
  try {
    // Map booking type to readable format
    const bookingTypeMap = {
      food: 'Food Order',
      event: 'Event Booking',
      hotel: 'Hotel Booking',
      tour: 'Tour Booking'
    };

    const displayType = bookingTypeMap[booking_type] || 'Booking';

    // Create notification for provider
    const notification = await Notification.create({
      user_id: provider_id,
      type: 'booking_request',
      title: `New ${displayType} Request`,
      message: `${tourist_name} has requested a ${displayType.toLowerCase()} for "${service_name}". Amount: $${total_amount?.toFixed(2) || '0.00'}`,
      booking_id,
      metadata: {
        tourist_id,
        tourist_name,
        booking_type,
        total_amount,
        service_name,
        created_at: new Date()
      }
    });

    return notification;
  } catch (error) {
    console.error('Error creating booking notification:', error);
    throw error;
  }
};

/**
 * Create notification when booking status is updated
 * 
 * @param {Object} params - Notification parameters
 * @param {string} params.user_id - User to notify (tourist or provider)
 * @param {string} params.booking_id - Booking ID
 * @param {string} params.old_status - Previous status
 * @param {string} params.new_status - New status
 * @param {string} params.booking_type - Type of booking
 * @param {string} params.message_details - Additional details
 * @returns {Promise<Object>} Created notification
 */
export const updateBookingStatusNotification = async ({
  user_id,
  booking_id,
  old_status,
  new_status,
  booking_type,
  message_details = ''
}) => {
  try {
    // Determine notification type based on new status
    let notificationType;
    let title;
    let message;

    switch (new_status) {
      case 'confirmed':
      case 'approved':
        notificationType = 'booking_approved';
        title = 'Booking Confirmed';
        message = `Your ${booking_type} booking has been confirmed. ${message_details}`;
        break;
      case 'rejected':
        notificationType = 'booking_rejected';
        title = 'Booking Rejected';
        message = `Your ${booking_type} booking has been rejected. ${message_details}`;
        break;
      case 'cancelled':
        notificationType = 'booking_cancelled';
        title = 'Booking Cancelled';
        message = `Your ${booking_type} booking has been cancelled. ${message_details}`;
        break;
      case 'completed':
      case 'delivered':
      case 'checked_out':
        notificationType = 'booking_completed';
        title = 'Booking Completed';
        message = `Your ${booking_type} booking has been completed. ${message_details}`;
        break;
      default:
        notificationType = 'booking_request';
        title = 'Booking Updated';
        message = `Your ${booking_type} booking status has been updated to ${new_status}. ${message_details}`;
    }

    const notification = await Notification.create({
      user_id,
      type: notificationType,
      title,
      message,
      booking_id,
      metadata: {
        old_status,
        new_status,
        booking_type,
        updated_at: new Date()
      }
    });

    return notification;
  } catch (error) {
    console.error('Error creating status update notification:', error);
    throw error;
  }
};

/**
 * Create notification for provider when a booking is cancelled by tourist
 * 
 * @param {Object} params - Notification parameters
 * @returns {Promise<Object>} Created notification
 */
export const cancelBookingNotification = async ({
  provider_id,
  tourist_name,
  booking_id,
  booking_type,
  cancellation_reason
}) => {
  try {
    const notification = await Notification.create({
      user_id: provider_id,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `${tourist_name} has cancelled their ${booking_type} booking. Reason: ${cancellation_reason || 'No reason provided'}`,
      booking_id,
      metadata: {
        tourist_name,
        booking_type,
        cancellation_reason,
        cancelled_at: new Date()
      }
    });

    return notification;
  } catch (error) {
    console.error('Error creating cancellation notification:', error);
    throw error;
  }
};

/**
 * Get unread notification count for a user
 * 
 * @param {string} user_id - User ID
 * @returns {Promise<number>} Count of unread notifications
 */
export const getUnreadNotificationCount = async (user_id) => {
  try {
    const count = await Notification.countDocuments({
      user_id,
      is_read: false
    });
    return count;
  } catch (error) {
    console.error('Error getting unread notification count:', error);
    return 0;
  }
};

/**
 * Mark all notifications as read for a user
 * 
 * @param {string} user_id - User ID
 * @returns {Promise<Object>} Update result
 */
export const markAllAsRead = async (user_id) => {
  try {
    const result = await Notification.updateMany(
      { user_id, is_read: false },
      { is_read: true, read_at: new Date() }
    );
    return result;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

export default {
  createBookingNotification,
  updateBookingStatusNotification,
  cancelBookingNotification,
  getUnreadNotificationCount,
  markAllAsRead
};
