/**
 * Profile management routes
 * Handles profile updates and image uploads for all user types
 */

import express from 'express';
import { 
    updateProfile, 
    getProfile, 
    uploadProfilePicture 
} from '../../controller/profile/profileController.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import { 
    uploadProfilePicture as uploadSingle,
    uploadMultiple,
    handleUploadError 
} from '../../middleware/upload.js';

const router = express.Router();

/**
 * @route GET /api/v1/profile
 * @desc Get current user's profile with formatted image URLs
 * @access Private
 */
router.get('/', verifyToken, getProfile);

/**
 * @route PUT /api/v1/profile
 * @desc Update user profile with optional file uploads
 * @access Private
 */
router.put('/', verifyToken, uploadMultiple, handleUploadError, updateProfile);

/**
 * @route POST /api/v1/profile/upload-picture
 * @desc Upload profile picture only
 * @access Private
 */
router.post('/upload-picture', verifyToken, uploadSingle, handleUploadError, uploadProfilePicture);

export default router;