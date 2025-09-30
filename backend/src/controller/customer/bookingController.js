import asyncHandler from 'express-async-handler';

// TODO: Replace these stubs with real implementations once booking logic is finished

export const createTourBooking = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Tour booking not implemented yet' });
});

export const createFoodOrder = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Food order not implemented yet' });
});

export const createEventBooking = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Event booking not implemented yet' });
});

export const createHotelBooking = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Hotel booking not implemented yet' });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Get my bookings not implemented yet' });
});

export const getBookingDetails = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Get booking details not implemented yet' });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Cancel booking not implemented yet' });
});

export const updateBooking = asyncHandler(async (req, res) => {
  res.status(501).json({ success: false, message: 'Update booking not implemented yet' });
});