/**
 * Provider Gallery Routes
 * Handles image gallery operations for all provider types
 */

import express from 'express';
import { verifyToken } from '../../middleware/auth.js';
import {
    uploadGalleryImage,
    uploadGalleryImages,
    handleUploadError
} from '../../middleware/upload.js';
import {
    addGalleryImage,
    getGalleryImages,
    deleteGalleryImage,
    getPublicGalleryImages
} from '../../controller/provider/galleryController.js';

const router = express.Router();

/**
 * @route GET /api/v1/provider/gallery/public/:providerId
 * @desc Get gallery images for any provider (public access for tourists)
 * @access Public
 */
router.get('/public/:providerId', getPublicGalleryImages);

// All routes below require authentication as a provider
router.use(verifyToken);

/**
 * @route POST /api/v1/provider/gallery/upload
 * @desc Upload a single gallery image
 * @access Private (Any provider type)
 */
router.post('/upload', uploadGalleryImage, handleUploadError, addGalleryImage);

/**
 * @route POST /api/v1/provider/gallery/upload-multiple
 * @desc Upload multiple gallery images
 * @access Private (Any provider type)
 */
router.post('/upload-multiple', uploadGalleryImages, handleUploadError, addGalleryImage);

/**
 * @route GET /api/v1/provider/gallery
 * @desc Get all gallery images for the logged-in provider
 * @access Private (Any provider type)
 */
router.get('/', getGalleryImages);

/**
 * @route DELETE /api/v1/provider/gallery/:imageId
 * @desc Delete a gallery image
 * @access Private (Any provider type)
 */
router.delete('/:imageId', deleteGalleryImage);

export default router;