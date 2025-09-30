import TourGuideBooking from "../../models/Booking/TourGuideBooking.model.js";
import HotelBooking from "../../models/Booking/HotelBooking.model.js";
import FoodOrder from "../../models/Food/FoodOrder.Model.js";
import EventBooking from "../../models/EventBookings/EventBooking.js";
import User from "../../models/Auth/User.Model.js";
import { sendEmail } from "../../mail/email.js";
import { bookingApprovedTemplate, bookingRejectedTemplate } from "../../mail/mailTemplate.js";

// Get Provider Bookings/Orders
export const getProviderBookings = async (req, res) => {
  try {
    const provider_id = req.user.id;
    const provider_role = req.user.role;
    const { status, startDate, endDate } = req.query;

    let bookings = [];
    const filter = {};
    
    if (status) filter.status = status;
    if (startDate && endDate) {
      filter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    switch (provider_role) {
      case 'tour_guide':
        bookings = await TourGuideBooking.find({ tour_guide_id: provider_id, ...filter })
          .populate('tourist_id', 'name email contact_number profile_picture')
          .sort({ createdAt: -1 });
        break;
        
      case 'hotel_manager':
        bookings = await HotelBooking.find({ hotel_manager_id: provider_id, ...filter })
          .populate('tourist_id', 'name email contact_number profile_picture')
          .sort({ createdAt: -1 });
        break;
        
      case 'food_provider':
        bookings = await FoodOrder.find({ provider_id, ...filter })
          .populate('tourist_id', 'name email contact_number profile_picture')
          .sort({ createdAt: -1 });
        break;
        
      case 'event_manager':
        // For event bookings, we need to find bookings for events created by this manager
        bookings = await EventBooking.find({ ...filter })
          .populate('user_id', 'name email contact_number profile_picture')
          .populate('event_id')
          .sort({ createdAt: -1 });
        
        // Filter bookings where the event belongs to this manager
        bookings = bookings.filter(booking => 
          booking.event_id && booking.event_id.toString() === provider_id
        );
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid provider role"
        });
    }

    res.status(200).json({
      success: true,
      bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Error fetching provider bookings:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch bookings"
    });
  }
};

// Approve Booking
export const approveBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const provider_id = req.user.id;
    const provider_role = req.user.role;

    let booking = null;
    let bookingType = '';
    let dateField = '';

    // Find and update booking based on provider role
    switch (provider_role) {
      case 'tour_guide':
        booking = await TourGuideBooking.findOneAndUpdate(
          { _id: bookingId, tour_guide_id: provider_id, status: 'pending' },
          { status: 'approved' },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        bookingType = 'Tour Guide Booking';
        dateField = 'booking_date';
        break;
        
      case 'hotel_manager':
        booking = await HotelBooking.findOneAndUpdate(
          { _id: bookingId, hotel_manager_id: provider_id, status: 'pending' },
          { status: 'approved' },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        bookingType = 'Hotel Booking';
        dateField = 'check_in_date';
        break;
        
      case 'food_provider':
        booking = await FoodOrder.findOneAndUpdate(
          { _id: bookingId, provider_id, status: 'pending' },
          { status: 'confirmed' },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        bookingType = 'Food Order';
        dateField = 'order_date';
        break;
        
      case 'event_manager':
        booking = await EventBooking.findOneAndUpdate(
          { _id: bookingId, status: 'pending' },
          { status: 'approved' },
          { new: true }
        ).populate('user_id', 'name email contact_number');
        bookingType = 'Event Booking';
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid provider role"
        });
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already processed"
      });
    }

    // Get provider details
    const provider = await User.findById(provider_id);

    // Send approval email to tourist
    const tourist = booking.tourist_id || booking.user_id;
    if (tourist && tourist.email) {
      try {
        await sendEmail({
          to: tourist.email,
          subject: 'Booking Approved - Your reservation is confirmed!',
          html: bookingApprovedTemplate({
            touristName: tourist.name,
            providerName: provider.name,
            bookingType,
            bookingDate: booking[dateField] ? new Date(booking[dateField]).toLocaleDateString() : new Date().toLocaleDateString(),
            details: getBookingDetails(booking, provider_role)
          })
        });
      } catch (emailError) {
        console.error('Failed to send approval email:', emailError);
        // Don't fail the approval if email fails
      }
    }

    res.status(200).json({
      success: true,
      message: "Booking approved successfully",
      booking
    });
  } catch (error) {
    console.error('Error approving booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to approve booking"
    });
  }
};

// Reject Booking
export const rejectBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { rejection_reason } = req.body;
    const provider_id = req.user.id;
    const provider_role = req.user.role;

    let booking = null;
    let bookingType = '';

    // Find and update booking based on provider role
    switch (provider_role) {
      case 'tour_guide':
        booking = await TourGuideBooking.findOneAndUpdate(
          { _id: bookingId, tour_guide_id: provider_id, status: 'pending' },
          { 
            status: 'rejected',
            rejection_reason: rejection_reason || 'Not available for selected date/time'
          },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        bookingType = 'Tour Guide Booking';
        break;
        
      case 'hotel_manager':
        booking = await HotelBooking.findOneAndUpdate(
          { _id: bookingId, hotel_manager_id: provider_id, status: 'pending' },
          { 
            status: 'rejected',
            rejection_reason: rejection_reason || 'Room not available'
          },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        bookingType = 'Hotel Booking';
        break;
        
      case 'food_provider':
        booking = await FoodOrder.findOneAndUpdate(
          { _id: bookingId, provider_id, status: 'pending' },
          { status: 'cancelled' },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        bookingType = 'Food Order';
        break;
        
      case 'event_manager':
        booking = await EventBooking.findOneAndUpdate(
          { _id: bookingId, status: 'pending' },
          { status: 'rejected' },
          { new: true }
        ).populate('user_id', 'name email contact_number');
        bookingType = 'Event Booking';
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid provider role"
        });
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or already processed"
      });
    }

    // Get provider details
    const provider = await User.findById(provider_id);

    // Send rejection email to tourist
    const tourist = booking.tourist_id || booking.user_id;
    if (tourist && tourist.email) {
      try {
        await sendEmail({
          to: tourist.email,
          subject: 'Booking Update - Unable to confirm your request',
          html: bookingRejectedTemplate({
            touristName: tourist.name,
            providerName: provider.name,
            bookingType,
            rejectionReason: rejection_reason || 'The provider is not available for your selected date/time'
          })
        });
      } catch (emailError) {
        console.error('Failed to send rejection email:', emailError);
      }
    }

    res.status(200).json({
      success: true,
      message: "Booking rejected",
      booking
    });
  } catch (error) {
    console.error('Error rejecting booking:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to reject booking"
    });
  }
};

// Update Booking Status (for other status changes)
export const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;
    const provider_id = req.user.id;
    const provider_role = req.user.role;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required"
      });
    }

    let booking = null;

    switch (provider_role) {
      case 'tour_guide':
        booking = await TourGuideBooking.findOneAndUpdate(
          { _id: bookingId, tour_guide_id: provider_id },
          { status },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        break;
        
      case 'hotel_manager':
        booking = await HotelBooking.findOneAndUpdate(
          { _id: bookingId, hotel_manager_id: provider_id },
          { status },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        break;
        
      case 'food_provider':
        booking = await FoodOrder.findOneAndUpdate(
          { _id: bookingId, provider_id },
          { status },
          { new: true }
        ).populate('tourist_id', 'name email contact_number');
        break;
        
      case 'event_manager':
        booking = await EventBooking.findOneAndUpdate(
          { _id: bookingId },
          { status },
          { new: true }
        ).populate('user_id', 'name email contact_number');
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: "Invalid provider role"
        });
    }

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update booking status"
    });
  }
};

// Helper function to get booking details string
const getBookingDetails = (booking, provider_role) => {
  switch (provider_role) {
    case 'tour_guide':
      return `${booking.number_of_people} people for ${booking.duration_hours} hours at ${booking.location}`;
    case 'hotel_manager':
      return `${booking.room_type} room for ${booking.number_of_guests} guests`;
    case 'food_provider':
      return `${booking.items?.length || 0} items - Total: $${booking.total_amount?.toFixed(2) || '0.00'}`;
    case 'event_manager':
      return 'Event booking';
    default:
      return 'Booking details';
  }
};

// Get Booking Statistics for Provider Dashboard
export const getBookingStats = async (req, res) => {
  try {
    const provider_id = req.user.id;
    const provider_role = req.user.role;

    let totalBookings = 0;
    let pendingBookings = 0;
    let approvedBookings = 0;
    let completedBookings = 0;
    let rejectedBookings = 0;

    switch (provider_role) {
      case 'tour_guide':
        totalBookings = await TourGuideBooking.countDocuments({ tour_guide_id: provider_id });
        pendingBookings = await TourGuideBooking.countDocuments({ tour_guide_id: provider_id, status: 'pending' });
        approvedBookings = await TourGuideBooking.countDocuments({ tour_guide_id: provider_id, status: 'approved' });
        completedBookings = await TourGuideBooking.countDocuments({ tour_guide_id: provider_id, status: 'completed' });
        rejectedBookings = await TourGuideBooking.countDocuments({ tour_guide_id: provider_id, status: 'rejected' });
        break;
        
      case 'hotel_manager':
        totalBookings = await HotelBooking.countDocuments({ hotel_manager_id: provider_id });
        pendingBookings = await HotelBooking.countDocuments({ hotel_manager_id: provider_id, status: 'pending' });
        approvedBookings = await HotelBooking.countDocuments({ hotel_manager_id: provider_id, status: 'approved' });
        completedBookings = await HotelBooking.countDocuments({ hotel_manager_id: provider_id, status: 'checked_out' });
        rejectedBookings = await HotelBooking.countDocuments({ hotel_manager_id: provider_id, status: 'rejected' });
        break;
        
      case 'food_provider':
        totalBookings = await FoodOrder.countDocuments({ provider_id });
        pendingBookings = await FoodOrder.countDocuments({ provider_id, status: 'pending' });
        approvedBookings = await FoodOrder.countDocuments({ provider_id, status: 'confirmed' });
        completedBookings = await FoodOrder.countDocuments({ provider_id, status: 'delivered' });
        rejectedBookings = await FoodOrder.countDocuments({ provider_id, status: 'cancelled' });
        break;
        
      case 'event_manager':
        const allEventBookings = await EventBooking.find({}).populate('event_id');
        const providerEventBookings = allEventBookings.filter(b => 
          b.event_id && b.event_id.toString() === provider_id
        );
        
        totalBookings = providerEventBookings.length;
        pendingBookings = providerEventBookings.filter(b => b.status === 'pending').length;
        approvedBookings = providerEventBookings.filter(b => b.status === 'approved').length;
        completedBookings = providerEventBookings.filter(b => b.status === 'completed').length;
        rejectedBookings = providerEventBookings.filter(b => b.status === 'rejected').length;
        break;
    }

    res.status(200).json({
      success: true,
      stats: {
        total: totalBookings,
        pending: pendingBookings,
        approved: approvedBookings,
        completed: completedBookings,
        rejected: rejectedBookings
      }
    });
  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch booking statistics"
    });
  }
};