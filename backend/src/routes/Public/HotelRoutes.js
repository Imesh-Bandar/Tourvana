import express from 'express';
import {
    getPublicHotels,
    getPublicHotelById,
    getPublicRoomsByHotel,
    getPublicHotelPackages,
    getPublicHotelReviews
} from '../../controller/Public/hotelController.js';

const router = express.Router();

// Public Hotel endpoints - no authentication required
// NOTE: Order matters! More specific routes should come before less specific ones
router.get('/:hotelId/rooms', getPublicRoomsByHotel);
router.get('/:hotelId/packages', getPublicHotelPackages);
router.get('/:hotelId/reviews', getPublicHotelReviews);
router.get('/:hotelId', getPublicHotelById);
router.get('/', getPublicHotels);

export default router;
 
// Basic public endpoints
router.get("/", getPublicHotels);
router.get("/:id", getPublicHotelById);
router.get("/:hotelId/rooms", getPublicRoomsByHotel);
router.get("/:hotelId/packages", getPublicHotelPackages);
router.get("/:hotelId/reviews", getPublicHotelReviews);
