import TourGuideBooking from '../../models/Booking/TourGuideBooking.model.js';
import FoodMenuBooking from '../../models/Booking/FoodMenuBooking.model.js';
import FoodPackageBooking from '../../models/Booking/FoodPackageBooking.model.js';
import EventTicketBooking from '../../models/Booking/EventTicketBooking.model.js';
import ProviderBooking from '../../models/Booking/ProviderBooking.model.js';
import User from '../../models/Auth/User.Model.js';
import Event from '../../models/EventManager/Event.model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Get the appropriate booking model based on booking type
 */
const getBookingModel = (bookingType) => {
  switch (bookingType) {
    case 'tour_guide':
      return TourGuideBooking;
    case 'food_menu':
      return FoodMenuBooking;
    case 'food_package':
      return FoodPackageBooking;
    case 'event_ticket':
      return EventTicketBooking;
    case 'provider':
    case 'provider_booking':
      return ProviderBooking;
    default:
      throw new Error('Invalid booking type');
  }
};

/**
 * Get the provider field name based on booking type
 */
const getProviderField = (bookingType) => {
  switch (bookingType) {
    case 'tour_guide':
      return 'tour_guide_id';
    case 'food_menu':
    case 'food_package':
      return 'provider_id';
    case 'event_ticket':
      return 'event_manager_id';
    case 'provider':
    case 'provider_booking':
      return 'provider_id';
    default:
      throw new Error('Invalid booking type');
  }
};

/**
 * Universal booking action handler
 * Handles accept, reject, confirm, cancel actions for all booking types
 */
export const handleBookingAction = async (req, res) => {
  try {
    const { bookingType, bookingId, action } = req.params;
    const { response_message, estimated_time, cancellation_reason, confirmation_code } = req.body;

    // Validate booking type
    const validBookingTypes = ['tour_guide', 'food_menu', 'food_package', 'event_ticket', 'provider', 'provider_booking'];
    if (!validBookingTypes.includes(bookingType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking type'
      });
    }

    // Validate action
    const validActions = ['accept', 'reject', 'confirm', 'cancel', 'checkin'];
    if (!validActions.includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action'
      });
    }

    const BookingModel = getBookingModel(bookingType);
    const providerField = getProviderField(bookingType);

    // Build query based on action
    let query = { _id: bookingId };
    
    if (['accept', 'reject'].includes(action)) {
      query[providerField] = req.user.userId;
      query.status = 'pending';
    } else if (action === 'confirm') {
      query[providerField] = req.user.userId;
      query.status = { $in: ['pending', 'accepted'] };
    } else if (action === 'checkin') {
      query[providerField] = req.user.userId;
      query.status = { $in: ['confirmed', 'accepted'] };
    }

    // Find booking with populated fields
    const booking = await BookingModel.findOne(query)
      .populate('tourist_id', 'name email')
      .populate(providerField, 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `Booking not found or cannot be ${action}ed`
      });
    }

    // Handle different actions
    let emailTemplate = '';
    let emailSubject = '';
    let emailData = {};

    switch (action) {
      case 'accept':
        if (bookingType === 'provider' || bookingType === 'provider_booking') {
          booking.status = 'approved'; // ProviderBooking uses 'approved' instead of 'accepted'
        } else {
          booking.status = 'accepted';
        }
        booking.response_date = new Date();
        if (booking.accepted_at !== undefined) {
          booking.accepted_at = new Date();
        }
        
        if (bookingType === 'tour_guide') {
          booking.guide_response = response_message || '';
        } else if (bookingType === 'food_menu' || bookingType === 'food_package') {
          booking.provider_response = response_message || '';
          booking.estimated_preparation_time = estimated_time || '';
        } else if (bookingType === 'event_ticket') {
          booking.manager_response = response_message || '';
        } else if (bookingType === 'provider' || bookingType === 'provider_booking') {
          booking.provider_response = response_message || '';
        }

        emailTemplate = 'booking_accepted';
        emailSubject = `${getBookingTypeDisplayName(bookingType)} Booking Accepted`;
        emailData = {
          tourist_name: booking.tourist_id.name,
          provider_name: booking[providerField].name,
          booking_number: booking.booking_number,
          response_message,
          estimated_time
        };
        break;

      case 'reject':
        booking.status = 'rejected';
        booking.response_date = new Date();
        booking.rejected_at = new Date();
        
        if (bookingType === 'tour_guide') {
          booking.guide_response = response_message || 'Booking not available';
        } else if (bookingType === 'food_menu' || bookingType === 'food_package') {
          booking.provider_response = response_message || 'Booking not available';
        } else if (bookingType === 'event_ticket') {
          booking.manager_response = response_message || 'Booking not available';
          
          // Update event registered count for event tickets
          const event = await Event.findById(booking.event_id);
          if (event) {
            event.registered_count = Math.max(0, event.registered_count - booking.number_of_tickets);
            await event.save();
          }
        }

        emailTemplate = 'booking_rejected';
        emailSubject = `${getBookingTypeDisplayName(bookingType)} Booking Update`;
        emailData = {
          tourist_name: booking.tourist_id.name,
          provider_name: booking[providerField].name,
          booking_number: booking.booking_number,
          response_message: response_message || 'Booking not available'
        };
        break;

      case 'confirm':
        booking.status = 'confirmed';
        booking.confirmed_at = new Date();
        
        if (bookingType === 'event_ticket') {
          booking.payment_status = 'paid';
        }

        emailTemplate = 'booking_confirmed';
        emailSubject = `${getBookingTypeDisplayName(bookingType)} Booking Confirmed`;
        emailData = {
          tourist_name: booking.tourist_id.name,
          provider_name: booking[providerField].name,
          booking_number: booking.booking_number
        };
        break;

      case 'checkin':
        if (bookingType !== 'event_ticket') {
          return res.status(400).json({
            success: false,
            message: 'Check-in is only available for event tickets'
          });
        }

        // Verify confirmation code if provided
        if (confirmation_code && booking.confirmation_code !== confirmation_code) {
          return res.status(400).json({
            success: false,
            message: 'Invalid confirmation code'
          });
        }

        if (booking.checked_in) {
          return res.status(400).json({
            success: false,
            message: 'Already checked in'
          });
        }

        booking.status = 'checked_in';
        booking.checked_in = true;
        booking.check_in_time = new Date();
        booking.checked_in_at = new Date();
        booking.checked_in_by = req.user.userId;
        break;

      case 'cancel':
        // Check authorization for cancellation
        const isTourist = booking.tourist_id._id.toString() === req.user.userId;
        const isProvider = booking[providerField]._id.toString() === req.user.userId;

        if (!isTourist && !isProvider) {
          return res.status(403).json({
            success: false,
            message: 'Not authorized to cancel this booking'
          });
        }

        // Check if booking can be cancelled
        if (booking.canBeCancelled && !booking.canBeCancelled()) {
          return res.status(400).json({
            success: false,
            message: 'This booking cannot be cancelled'
          });
        }

        // Calculate cancellation charges if method exists
        let cancellationCharges = 0;
        let refundAmount = 0;
        if (booking.calculateCancellationCharges) {
          const charges = booking.calculateCancellationCharges();
          if (typeof charges === 'object') {
            cancellationCharges = charges.charges || 0;
            refundAmount = charges.refund || 0;
          } else {
            cancellationCharges = charges;
            refundAmount = Math.max(0, booking.total_amount - charges);
          }
        }

        booking.status = 'cancelled';
        booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
        booking.cancelled_at = new Date();
        booking.cancelled_by = req.user.userId;
        booking.cancellation_charges = cancellationCharges;
        booking.refund_amount = refundAmount;

        // Update event registered count for event tickets
        if (bookingType === 'event_ticket') {
          const event = await Event.findById(booking.event_id);
          if (event) {
            event.registered_count = Math.max(0, event.registered_count - booking.number_of_tickets);
            await event.save();
          }
        }

        emailTemplate = 'booking_cancelled';
        emailSubject = `${getBookingTypeDisplayName(bookingType)} Booking Cancelled`;
        const recipient = isTourist ? booking[providerField] : booking.tourist_id;
        const cancelledBy = isTourist ? booking.tourist_id.name : booking[providerField].name;
        
        emailData = {
          recipient_name: recipient.name,
          cancelled_by: cancelledBy,
          booking_number: booking.booking_number,
          cancellation_reason: booking.cancellation_reason,
          cancellation_charges,
          refund_amount: refundAmount
        };
        break;
    }

    // Save booking
    await booking.save();

    // Send email notification (except for check-in)
    if (action !== 'checkin' && emailTemplate) {
      try {
        const recipientEmail = action === 'cancel' 
          ? (booking.tourist_id._id.toString() === req.user.userId 
              ? booking[providerField].email 
              : booking.tourist_id.email)
          : booking.tourist_id.email;

        await sendEmail({
          to: recipientEmail,
          subject: emailSubject,
          template: emailTemplate,
          data: emailData
        });
      } catch (emailError) {
        console.error(`Failed to send ${action} email:`, emailError);
      }
    }

    // Prepare response data
    const responseData = { booking };
    if (action === 'cancel') {
      responseData.cancellation_charges = cancellationCharges;
      responseData.refund_amount = refundAmount;
    }

    res.status(200).json({
      success: true,
      message: `Booking ${action}ed successfully`,
      data: responseData
    });

  } catch (error) {
    console.error(`Booking ${req.params.action} error:`, error);
    res.status(500).json({
      success: false,
      message: `Error ${req.params.action}ing booking`,
      error: process.env.NODE_ENV === 'development' ? error.message : `${req.params.action} failed`
    });
  }
};

/**
 * Update booking status (for operational statuses like preparing, ready, delivered)
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingType, bookingId } = req.params;
    const { status } = req.body;

    // Validate booking type
    const validBookingTypes = ['food_menu', 'food_package'];
    if (!validBookingTypes.includes(bookingType)) {
      return res.status(400).json({
        success: false,
        message: 'Status updates are only available for food bookings'
      });
    }

    const validStatuses = ['preparing', 'ready', 'delivered', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const BookingModel = getBookingModel(bookingType);
    const booking = await BookingModel.findOne({
      _id: bookingId,
      provider_id: req.user.userId
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.status = status;
    
    // Update corresponding timestamp
    switch(status) {
      case 'preparing':
        booking.prepared_at = new Date();
        break;
      case 'delivered':
        booking.delivered_at = new Date();
        break;
      case 'completed':
        booking.completed_at = new Date();
        break;
    }

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: `Booking Status Update - ${status}`,
        template: 'booking_status_update',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number,
          status: status.replace('_', ' ')
        }
      });
    } catch (emailError) {
      console.error('Failed to send status update email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Get display name for booking type
 */
const getBookingTypeDisplayName = (bookingType) => {
  const displayNames = {
    tour_guide: 'Tour Guide',
    food_menu: 'Food Menu',
    food_package: 'Food Package',
    event_ticket: 'Event Ticket'
  };
  return displayNames[bookingType] || 'Booking';
};

export default {
  handleBookingAction,
  updateBookingStatus
};