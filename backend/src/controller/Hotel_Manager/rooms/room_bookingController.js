// controller/Hotel_Manager/rooms/room_bookingController.js

import Room from "../../../models/Hotel_Manager/hotel_rooms.model.js";
import RoomBooking from "../../../models/Hotel_Manager/room_booking.js";

/* ============================ helpers ============================ */

// NEW: normalize a Date to "YYYY-MM-DD" so we compare days (UTC day, not time)
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

// NEW: iterate each day (inclusive) in a range
const eachDay = (start, end) => {
  const s = new Date(dayKey(start));
  const e = new Date(dayKey(end));
  const days = [];
  for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    days.push(dayKey(d));
  }
  return days;
};

// CHANGED: tiny helper to safely get a string user id from req.user or a doc
const toId = (v) =>
  (v && typeof v === "object" && v._id ? v._id.toString() : v?.toString?.()) || null;

const getReqUserId = (req) => toId(req?.user?._id) || toId(req?.user?.userId);

// UPDATED: overlap check (use AND conditions; not $or with one object)
const hasOverlappingBooking = async (roomId, start, end, excludeId = null) => {
  const filter = {
    room_id: roomId,
    status: { $in: ["pending", "confirmed", "checked_in"] }, // active holds
    start_date: { $lte: end },
    end_date: { $gte: start },
  };
  // NEW: allow excluding the current booking when reconfirming
  if (excludeId) filter._id = { $ne: excludeId };
  return !!(await RoomBooking.exists(filter));
};

// NEW: optional availability-array guard (if you actively maintain it on Room)
const isRangeFreeInAvailability = (room, start, end) => {
  if (!Array.isArray(room.availability) || room.availability.length === 0) {
    // If you don't maintain availability per-day on Room, treat as unknown/OK
    return true;
  }
  const keys = eachDay(start, end);
  // For every requested day, there must be a matching availability item not booked
  return keys.every((k) => {
    const item = room.availability.find((x) => dayKey(x.date) === k);
    return item && !item.isBooked;
  });
};

// NEW: mark/unmark dates in Room.availability (only if you use/maintain it)
const markDatesBooked = async (room, start, end, isBooked) => {
  if (!Array.isArray(room.availability)) return; // nothing to do
  const keys = new Set(eachDay(start, end));
  let changed = false;

  // mark existing availability entries
  room.availability.forEach((x) => {
    if (keys.has(dayKey(x.date))) {
      if (!!x.isBooked !== !!isBooked) {
        x.isBooked = !!isBooked;
        changed = true;
      }
    }
  });

  // If you want to auto-create missing days on confirm, uncomment:
  // for (const k of keys) {
  //   if (!room.availability.find((x) => dayKey(x.date) === k)) {
  //     room.availability.push({ date: new Date(k), isBooked: !!isBooked });
  //     changed = true;
  //   }
  // }

  if (changed) await room.save();
};

// NEW: history helper
const pushHistory = (booking, by, action, note = "") => {
  booking.history = booking.history || [];
  booking.history.push({ by, action, note, at: new Date() });
};

// NEW: simple role checks (works with your JWT user payload)
const isAdmin = (u) => u?.primary_role === "admin" || u?.roles?.includes?.("admin");
const isManager = (u) =>
  u?.primary_role === "hotel_manager" || u?.roles?.includes?.("hotel_manager");

// CHANGED: canManage accepts either req.user._id or req.user.userId
const canManage = (booking, user) => {
  const userId = toId(user?._id) || toId(user?.userId);
  const managerId = toId(booking?.manager_id);
  return !!booking && (isAdmin(user) || (managerId && userId && managerId === userId));
};

/* ============================ create booking ============================ */

// CHANGED: booking now starts as "pending" (manager must approve)
// CHANGED: do NOT mark availability here—only when manager confirms
export const bookRoom = async (req, res) => {
  try {
    // UPDATED: accept either body fields or your old shape
    const roomId =
      req.body.room_id || req.body.room_Id || req.params.id; // support body.room_id, body.room_Id, or /book/:id
    const userId = req.body.user_id || req.body.user_Id || getReqUserId(req); // prefer authenticated user
    const { start_date, end_date, total_amount } = req.body;

    if (!roomId || !userId || !start_date || !end_date) {
      return res
        .status(400)
        .json({ success: false, message: "roomId, userId, start_date, end_date are required" });
    }

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: "Room not found" });

    const start = new Date(start_date);
    const end = new Date(end_date);

    // FIX: robust overlap check using bookings collection
    if (await hasOverlappingBooking(room._id, start, end)) {
      return res
        .status(400)
        .json({ success: false, message: "Room already has a booking in this date range" });
    }

    // Optional: also check availability array if you keep it
    if (!isRangeFreeInAvailability(room, start, end)) {
      return res
        .status(400)
        .json({ success: false, message: "Room availability calendar says not available" });
    }

    // Calculate if client didn't pass
    const days = Math.max(1, eachDay(start, end).length);
    const amount =
      typeof total_amount === "number" ? total_amount : Number(room.price_per_night || 0) * days;

    const booking = await RoomBooking.create({
      room_id: room._id,
      manager_id: room.manager_id || room.hotel_manager_id, // UPDATED: support both fields
      room_type: room.room_type,
      description: room.description,
      price_per_night: room.price_per_night,
      capacity: room.capacity,
      amenities: room.amenities,
      location: room.location, // NEW: snapshot string location if schema has it
      user_id: userId,
      start_date: start,
      end_date: end,
      total_amount: amount,
      status: "pending", // CHANGED: pending until manager acts
      payment_status: "pending",
      history: [{ by: userId, action: "create", note: "Booking requested", at: new Date() }],
    });

    return res
      .status(201)
      .json({ success: true, message: "Booking created (pending approval)", data: { booking } });
  } catch (err) {
    console.error("bookRoom error:", err);
    return res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

/* ============================ manager views/actions ============================ */

// NEW: list bookings for the logged-in manager
// GET /api/rooms/bookings/manager?status=pending|confirmed|checked_in|checked_out|rejected|cancelled|all
// NEW: accepts optional ?manager_id= for Postman testing (if your auth is not attached)
export const listManagerBookings = async (req, res) => {
  try {
    const { status, manager_id } = req.query;

    // CHANGED: use JWT user first; fallback to ?manager_id= for testing
    const managerId = getReqUserId(req) || toId(manager_id);
    if (!managerId) {
      return res.status(400).json({
        success: false,
        message: "Missing manager identity: login as hotel_manager or pass ?manager_id=",
      });
    }

    const filter = { manager_id: managerId };
    if (status && status !== "all") filter.status = status;

    const bookings = await RoomBooking.find(filter)
      .sort({ createdAt: -1 })
      .populate("user_id", "name email")
      .populate("room_id", "room_type location");

    return res.json({ success: true, data: { bookings } });
  } catch (err) {
    console.error("listManagerBookings error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch bookings", error: err.message });
  }
};

// NEW: get single booking details
// GET /api/rooms/bookings/:id
export const getBookingById = async (req, res) => {
  try {
    const booking = await RoomBooking.findById(req.params.id)
      .populate("user_id", "name email phone")
      .populate("room_id", "room_type location");

    if (!booking)
      return res.status(404).json({ success: false, message: "Booking not found" });
    if (!canManage(booking, req.user))
      return res.status(403).json({ success: false, message: "Forbidden" });

    return res.json({ success: true, data: { booking } });
  } catch (err) {
    console.error("getBookingById error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to fetch booking", error: err.message });
  }
};

// NEW: approve / reject / cancel
// PATCH /api/rooms/bookings/:id/status  { status, manager_response? }
export const updateBookingStatus = async (req, res) => {
  try {
    const { status, manager_response } = req.body;
    const allowed = ["confirmed", "rejected", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const booking = await RoomBooking.findById(req.params.id).populate("room_id");
    if (!booking)
      return res.status(404).json({ success: false, message: "Booking not found" });
    if (!canManage(booking, req.user))
      return res.status(403).json({ success: false, message: "Forbidden" });

    // guard transitions
    if (["checked_in", "checked_out"].includes(booking.status)) {
      return res
        .status(400)
        .json({ success: false, message: "Cannot change status after check-in/out" });
    }
    if (status === "confirmed" && booking.status !== "pending") {
      return res
        .status(400)
        .json({ success: false, message: "Only pending bookings can be confirmed" });
    }

    // NEW: before confirming, re-check overlaps (exclude this booking id)
    if (
      status === "confirmed" &&
      (await hasOverlappingBooking(
        // CHANGED: ensure we pass an ObjectId (not a populated doc)
        booking.room_id?._id || booking.room_id,
        booking.start_date,
        booking.end_date,
        booking._id
      ))
    ) {
      return res
        .status(409)
        .json({ success: false, message: "Booking overlaps with another active booking" });
    }

    const prev = booking.status;
    booking.status = status;
    if (manager_response) booking.manager_response = manager_response;
    pushHistory(booking, getReqUserId(req), `status:${prev}->${status}`, manager_response || "");

    // UPDATED: mark room availability on confirm; release if cancel/reject
    const roomDocId = booking.room_id?._id || booking.room_id;
    const room = roomDocId ? await Room.findById(roomDocId) : null;
    if (room) {
      if (status === "confirmed") {
        await markDatesBooked(room, booking.start_date, booking.end_date, true);
      }
      if (status === "rejected" || status === "cancelled") {
        await markDatesBooked(room, booking.start_date, booking.end_date, false);
      }
    }

    await booking.save();
    return res.json({ success: true, message: `Booking ${status}`, data: { booking } });
  } catch (err) {
    console.error("updateBookingStatus error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to update booking status", error: err.message });
  }
};

// NEW: check-in
// POST /api/rooms/bookings/:id/check-in
export const checkInBooking = async (req, res) => {
  try {
    const booking = await RoomBooking.findById(req.params.id);
    if (!booking)
      return res.status(404).json({ success: false, message: "Booking not found" });
    if (!canManage(booking, req.user))
      return res.status(403).json({ success: false, message: "Forbidden" });

    if (booking.status !== "confirmed") {
      return res
        .status(400)
        .json({ success: false, message: "Only confirmed bookings can be checked in" });
    }

    booking.status = "checked_in";
    booking.check_in_time = new Date(); // NEW
    pushHistory(booking, getReqUserId(req), "check_in", req.body?.note || "");

    await booking.save();
    return res.json({ success: true, message: "Guest checked in", data: { booking } });
  } catch (err) {
    console.error("checkInBooking error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to check in", error: err.message });
  }
};

// NEW: check-out (with optional extra charges)
// POST /api/rooms/bookings/:id/check-out   { extra_charges?: number, note?: string }
export const checkOutBooking = async (req, res) => {
  try {
    const { extra_charges = 0, note = "" } = req.body || {};
    const booking = await RoomBooking.findById(req.params.id);
    if (!booking)
      return res.status(404).json({ success: false, message: "Booking not found" });
    if (!canManage(booking, req.user))
      return res.status(403).json({ success: false, message: "Forbidden" });

    if (booking.status !== "checked_in") {
      return res
        .status(400)
        .json({ success: false, message: "Only checked-in bookings can be checked out" });
    }

    if (extra_charges && Number(extra_charges) > 0) {
      booking.total_amount = Number(booking.total_amount || 0) + Number(extra_charges);
    }

    booking.status = "checked_out";
    booking.check_out_time = new Date(); // NEW
    pushHistory(
      booking,
      getReqUserId(req),
      `check_out(+${Number(extra_charges || 0).toFixed(2)})`,
      note
    );

    await booking.save();
    return res.json({ success: true, message: "Guest checked out", data: { booking } });
  } catch (err) {
    console.error("checkOutBooking error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Failed to check out", error: err.message });
  }
};

/* ============================ general views (kept) ============================ */

// CHANGED: return success + empty array instead of 404
export const viewBookings = async (req, res) => {
  try {
    const bookings = await RoomBooking.find().populate("room_id").populate("user_id").exec();

    return res.status(200).json({ success: true, data: { bookings } }); // CHANGED
  } catch (err) {
    console.error("viewBookings error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: err.message });
  }
};

export const viewUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await RoomBooking.find({ user_id: userId })
      .populate("room_id")
      .populate("user_id")
      .exec();

    return res.status(200).json({ success: true, data: { bookings } }); // CHANGED
  } catch (err) {
    console.error("viewUserBookings error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: err.message });
  }
};

/* ============================ update/delete (kept) ============================ */

// NOTE: This is a generic updater. In production you may want to whitelist fields.
export const updateBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;

    // OPTIONAL: enforce manager ownership if a manager is updating
    // const existing = await RoomBooking.findById(bookingId);
    // if (!existing) return res.status(404).json({ success:false, message:"Booking not found" });
    // if (isManager(req.user) && !canManage(existing, req.user)) {
    //   return res.status(403).json({ success:false, message:"Forbidden" });
    // }

    const updatedBooking = await RoomBooking.findByIdAndUpdate(bookingId, req.body, { new: true });

    if (!updatedBooking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    res.status(200).json({
      success: true,
      message: "Booking updated successfully",
      data: { booking: updatedBooking },
    });
  } catch (err) {
    console.error("updateBooking error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// UPDATED: if a confirmed/checked_in booking is deleted, release availability dates
export const deleteBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const toDelete = await RoomBooking.findById(bookingId);

    if (!toDelete) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    // OPTIONAL: ownership guard
    if (isManager(req.user) && !canManage(toDelete, req.user)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (["confirmed", "checked_in"].includes(toDelete.status)) {
      const room = await Room.findById(toDelete.room_id);
      if (room) {
        await markDatesBooked(room, toDelete.start_date, toDelete.end_date, false);
      }
    }

    await RoomBooking.findByIdAndDelete(bookingId);
    res.status(200).json({ success: true, message: "Booking deleted successfully" });
  } catch (err) {
    console.error("deleteBooking error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

/* ============================ optional default export ============================ */

export default {
  bookRoom,
  listManagerBookings,
  getBookingById,
  updateBookingStatus,
  checkInBooking,
  checkOutBooking,
  viewBookings,
  viewUserBookings,
  updateBooking,
  deleteBooking,
};
