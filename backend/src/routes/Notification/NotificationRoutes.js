import express from 'express';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getUnreadCount
} from '../../controller/notification/NotificationController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

router.get('/', getUserNotifications); // Get all notifications for logged-in user
router.get('/unread-count', getUnreadCount); // Get unread notification count
router.put('/:id/read', markNotificationAsRead); // Mark specific notification as read
router.put('/read-all', markAllNotificationsAsRead); // Mark all notifications as read
router.delete('/:id', deleteNotification); // Delete a notification

export default router;