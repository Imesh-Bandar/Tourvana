import FoodPackageBooking from '../../models/Booking/FoodPackageBooking.model.js';
import FoodPackage from '../../models/Food/FoodPackage.model.js';
import User from '../../models/Auth/User.Model.js';
import { sendEmail } from '../../mail/email.js';

/**
 * Create a new food package booking
 */
export const createFoodPackageBooking = async (req, res) => {
  try {
    const {
      provider_id,
      package_id,
      number_of_packages,
      booking_date,
      delivery_time,
      service_type,
      event_type,
      event_date,
      guest_count,
      delivery_address,
      location_notes,
      contact_name,
      contact_email,
      contact_phone,
      dietary_restrictions,
      allergies,
      special_requests,
      customization_requests,
      delivery_fee,
      service_charge,
      tax,
      discount
    } = req.body;

    // Validate tourist
    const tourist = await User.findById(req.user.userId);
    if (!tourist) {
      return res.status(404).json({
        success: false,
        message: 'Tourist not found'
      });
    }

    // Validate provider
    const provider = await User.findById(provider_id);
    if (!provider || provider.primary_role !== 'food_provider') {
      return res.status(404).json({
        success: false,
        message: 'Food provider not found'
      });
    }

    // Validate package
    const foodPackage = await FoodPackage.findById(package_id).populate('items.item_id');
    if (!foodPackage) {
      return res.status(404).json({
        success: false,
        message: 'Food package not found'
      });
    }

    if (!foodPackage.is_available) {
      return res.status(400).json({
        success: false,
        message: 'Food package is not available'
      });
    }

    // Create package items snapshot
    const packageItems = foodPackage.items.map(item => ({
      name: item.item_id ? item.item_id.name : 'Item',
      quantity: item.quantity
    }));

    // Create booking
    const booking = new FoodPackageBooking({
      tourist_id: req.user.userId,
      provider_id,
      package_id,
      package_name: foodPackage.name,
      package_description: foodPackage.description,
      package_items: packageItems,
      serves: foodPackage.serves,
      number_of_packages: number_of_packages || 1,
      booking_date,
      delivery_time,
      service_type: service_type || 'delivery',
      event_type,
      event_date,
      guest_count,
      delivery_address,
      location_notes,
      contact_name,
      contact_email,
      contact_phone,
      dietary_restrictions,
      allergies,
      special_requests,
      customization_requests,
      package_price: foodPackage.price,
      delivery_fee: delivery_fee || 0,
      service_charge: service_charge || 0,
      tax: tax || 0,
      discount: discount || 0
    });

    booking.calculateTotal();
    await booking.save();

    // Send notification email to provider
    try {
      await sendEmail({
        to: provider.email,
        subject: 'New Food Package Booking',
        template: 'booking_request',
        data: {
          provider_name: provider.name,
          tourist_name: tourist.name,
          booking_number: booking.booking_number,
          package_name: foodPackage.name,
          number_of_packages,
          booking_date: new Date(booking_date).toLocaleDateString(),
          delivery_time,
          total_amount: booking.total_amount
        }
      });
    } catch (emailError) {
      console.error('Failed to send booking notification:', emailError);
    }

    // Populate booking
    const populatedBooking = await FoodPackageBooking.findById(booking._id)
      .populate('tourist_id', 'name email contact_number')
      .populate('provider_id', 'name email contact_number')
      .populate('package_id', 'name description image_url');

    res.status(201).json({
      success: true,
      message: 'Food package booking created successfully',
      data: { booking: populatedBooking }
    });

  } catch (error) {
    console.error('Create food package booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Booking creation failed'
    });
  }
};

/**
 * Get all food package bookings for a tourist
 */
export const getTouristFoodPackageBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { tourist_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      FoodPackageBooking.find(filter)
        .populate('provider_id', 'name email contact_number profile_picture')
        .populate('package_id', 'name description image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackageBooking.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get tourist food package bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get all food package bookings for a provider
 */
export const getProviderFoodPackageBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page);
    const pageSize = Math.min(parseInt(limit), 50);
    const skip = (pageNum - 1) * pageSize;

    const filter = { provider_id: req.user.userId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [bookings, totalCount] = await Promise.all([
      FoodPackageBooking.find(filter)
        .populate('tourist_id', 'name email contact_number profile_picture')
        .populate('package_id', 'name description image_url')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize),
      FoodPackageBooking.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      data: {
        bookings,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / pageSize),
          totalCount,
          pageSize
        }
      }
    });

  } catch (error) {
    console.error('Get provider food package bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Get booking details by ID
 */
export const getFoodPackageBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await FoodPackageBooking.findById(bookingId)
      .populate('tourist_id', 'name email contact_number profile_picture')
      .populate('provider_id', 'name email contact_number profile_picture')
      .populate('package_id', 'name description image_url items');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isProvider = booking.provider_id._id.toString() === req.user.userId;

    if (!isTourist && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: { booking }
    });

  } catch (error) {
    console.error('Get food package booking details error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking details',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Fetch failed'
    });
  }
};

/**
 * Provider accepts a booking
 */
export const acceptFoodPackageBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { provider_response, estimated_preparation_time } = req.body;

    const booking = await FoodPackageBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be accepted'
      });
    }

    booking.status = 'accepted';
    booking.provider_response = provider_response || '';
    booking.estimated_preparation_time = estimated_preparation_time || '';
    booking.response_date = new Date();
    booking.accepted_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Food Package Booking Accepted',
        template: 'booking_accepted',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number,
          provider_response,
          estimated_preparation_time
        }
      });
    } catch (emailError) {
      console.error('Failed to send acceptance email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking accepted successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Accept food package booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Accept failed'
    });
  }
};

/**
 * Provider confirms a booking
 */
export const confirmFoodPackageBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { provider_response } = req.body;

    const booking = await FoodPackageBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId,
      status: 'accepted'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be confirmed'
      });
    }

    booking.status = 'confirmed';
    booking.provider_response = provider_response || booking.provider_response;
    booking.confirmed_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Food Package Booking Confirmed',
        template: 'booking_confirmed',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number
        }
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking confirmed successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Confirm food package booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Confirm failed'
    });
  }
};

/**
 * Provider rejects a booking
 */
export const rejectFoodPackageBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { provider_response } = req.body;

    const booking = await FoodPackageBooking.findOne({
      _id: bookingId,
      provider_id: req.user.userId,
      status: 'pending'
    }).populate('tourist_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or cannot be rejected'
      });
    }

    booking.status = 'rejected';
    booking.provider_response = provider_response || 'Booking not available';
    booking.response_date = new Date();
    booking.rejected_at = new Date();

    await booking.save();

    // Send notification to tourist
    try {
      const provider = await User.findById(req.user.userId);
      await sendEmail({
        to: booking.tourist_id.email,
        subject: 'Food Package Booking Update',
        template: 'booking_rejected',
        data: {
          tourist_name: booking.tourist_id.name,
          provider_name: provider.name,
          booking_number: booking.booking_number,
          provider_response
        }
      });
    } catch (emailError) {
      console.error('Failed to send rejection email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking rejected',
      data: { booking }
    });

  } catch (error) {
    console.error('Reject food package booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Reject failed'
    });
  }
};

/**
 * Update booking status (preparing, ready, delivered, completed)
 */
export const updateFoodPackageBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    const validStatuses = ['preparing', 'ready', 'delivered', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
      });
    }

    const booking = await FoodPackageBooking.findOne({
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
    console.error('Update food package booking status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating booking status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Update failed'
    });
  }
};

/**
 * Cancel a booking (tourist or provider)
 */
export const cancelFoodPackageBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await FoodPackageBooking.findById(bookingId)
      .populate('tourist_id', 'name email')
      .populate('provider_id', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization
    const isTourist = booking.tourist_id._id.toString() === req.user.userId;
    const isProvider = booking.provider_id._id.toString() === req.user.userId;

    if (!isTourist && !isProvider) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled'
      });
    }

    // Calculate cancellation charges
    const { charges, refund } = booking.calculateCancellationCharges();

    booking.status = 'cancelled';
    booking.cancellation_reason = cancellation_reason || 'Cancelled by user';
    booking.cancelled_at = new Date();
    booking.cancelled_by = req.user.userId;

    await booking.save();

    // Send notification to the other party
    const recipient = isTourist ? booking.provider_id : booking.tourist_id;
    const cancelledBy = isTourist ? booking.tourist_id.name : booking.provider_id.name;

    try {
      await sendEmail({
        to: recipient.email,
        subject: 'Booking Cancelled',
        template: 'booking_cancelled',
        data: {
          recipient_name: recipient.name,
          cancelled_by: cancelledBy,
          booking_number: booking.booking_number,
          cancellation_reason: booking.cancellation_reason,
          cancellation_charges: charges,
          refund_amount: refund
        }
      });
    } catch (emailError) {
      console.error('Failed to send cancellation email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { 
        booking,
        cancellation_charges: charges,
        refund_amount: refund
      }
    });

  } catch (error) {
    console.error('Cancel food package booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Cancellation failed'
    });
  }
};

export default {
  createFoodPackageBooking,
  getTouristFoodPackageBookings,
  getProviderFoodPackageBookings,
  getFoodPackageBookingDetails,
  acceptFoodPackageBooking,
  confirmFoodPackageBooking,
  rejectFoodPackageBooking,
  updateFoodPackageBookingStatus,
  cancelFoodPackageBooking
};
