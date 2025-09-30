import express from 'express';
import {
  getAllPublicRooms,
  getRoomById,
  getRoomsByHotelManager,
  getAllRoomPackages,
  getFeaturedRooms,
  getFeaturedRoomPackages,
  searchRooms,
  getRoomStats
} from '../../controller/Hotel_Manager/PublicHotelController.js';

const router = express.Router();

/**
 * Public Hotel Routes (No authentication required)
 * For tourists to browse rooms and packages
 */

// GET /api/v1/public/hotels/rooms - Get all rooms with filters
router.get('/rooms', getAllPublicRooms);

// GET /api/v1/public/hotels/rooms/search - Advanced search for rooms
router.get('/rooms/search', searchRooms);

// GET /api/v1/public/hotels/rooms/featured - Get featured rooms
router.get('/rooms/featured', getFeaturedRooms);

// GET /api/v1/public/hotels/rooms/stats - Get room statistics
router.get('/rooms/stats', getRoomStats);

// GET /api/v1/public/hotels/packages - Get all room packages
router.get('/packages', getAllRoomPackages);

// GET /api/v1/public/hotels/packages/featured - Get featured room packages
router.get('/packages/featured', getFeaturedRoomPackages);

// GET /api/v1/public/hotels/manager/:managerId/rooms - Get rooms by hotel manager
router.get('/manager/:managerId/rooms', getRoomsByHotelManager);

// GET /api/v1/public/hotels/rooms/:id - Get room by ID
router.get('/rooms/:id', getRoomById);

export default router;