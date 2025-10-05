/**
 * Upload Routes
 * Handles file upload endpoints
 */

import express from 'express';
import { uploadImage, uploadMultipleImages } from '../../controller/upload/uploadController.js';
import { uploadServiceImage, uploadServiceImages, handleUploadError } from '../../middleware/upload.js';
import { verifyToken } from '../../middleware/auth.js';

const router = express.Router();

/**
 * @route   POST /api/upload/image
 * @desc    Upload a single image
 * @access  Private
 */
router.post('/image', verifyToken, uploadServiceImage, uploadImage);

/**
 * @route   POST /api/upload/images
 * @desc    Upload multiple images
 * @access  Private
 */
router.post('/images', verifyToken, uploadServiceImages, uploadMultipleImages);

// Error handling middleware
router.use(handleUploadError);

export default router;
