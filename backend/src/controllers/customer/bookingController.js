/**
 * Customer booking controller (Legacy - redirects to new booking system)
 * This file exists for backward compatibility
 */

import { 
  createBooking,
  getTouristBookings,
  getBookingDetails as getBookingById,
  cancelBooking as cancelBookingById
} from '../../controller/booking/bookingController.js';

// Legacy function names for backward compatibility
export const createTourBooking = async (req, res) => {
  req.body.provider_type = 'tour_guide';
  return createBooking(req, res);
};

export const createFoodOrder = async (req, res) => {
  req.body.provider_type = 'food_provider';
  return createBooking(req, res);
};

export const createEventBooking = async (req, res) => {
  req.body.provider_type = 'event_manager';
  return createBooking(req, res);
};

export const createHotelBooking = async (req, res) => {
  req.body.provider_type = 'hotel_manager';
  return createBooking(req, res);
};

export const getMyBookings = getTouristBookings;

export const getBookingDetails = getBookingById;

export const cancelBooking = cancelBookingById;

export const updateBooking = async (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Booking updates are not currently supported. Please cancel and create a new booking if needed.'
  });
};

export default {
  createTourBooking,
  createFoodOrder,
  createEventBooking,
  createHotelBooking,
  getMyBookings,
  getBookingDetails,
  cancelBooking,
  updateBooking
};