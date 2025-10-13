import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  // User who receives the notification
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  
  // Notification type
  type: {
    type: String,
    enum: ['booking_request', 'booking_approved', 'booking_rejected', 'booking_cancelled', 'booking_completed', 'service_created', 'system'],
    required: [true, 'Notification type is required']
  },
  
  // Title and message
  title: {
    type: String,
    required: [true, 'Title is required']
  },
  
  message: {
    type: String,
    required: [true, 'Message is required']
  },
  
  // Related booking (if applicable)
  booking_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProviderBooking'
  },
  
  // Notification status
  is_read: {
    type: Boolean,
    default: false
  },
  
  read_at: {
    type: Date
  },
  
  // Additional data (flexible for different notification types)
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Indexes for better query performance
notificationSchema.index({ user_id: 1, is_read: 1 });
notificationSchema.index({ created_at: -1 });

// Method to mark as read
notificationSchema.methods.markAsRead = async function() {
  this.is_read = true;
  this.read_at = new Date();
  return this.save();
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;