/**
 * Provider Gallery Controller
 * Handles provider gallery image operations
 */

import User from '../../models/Auth/User.Model.js';
import { getFileUrl, deleteFile } from '../../middleware/upload.js';
import mongoose from 'mongoose';

/**
 * Add gallery image(s) to provider profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const addGalleryImage = async (req, res) => {
    try {
        const userId = req.user.id;
        let imagePaths = [];

        // Handle single file upload
        if (req.file) {
            imagePaths.push(req.file.path);
        }

        // Handle multiple file upload
        if (req.files && Array.isArray(req.files)) {
            imagePaths = req.files.map(file => file.path);
        }

        if (imagePaths.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No images uploaded'
            });
        }

        // Get provider role based on user's primary role
        const user = await User.findById(userId);
        const providerRole = user.primary_role;

        // Update the appropriate gallery field based on provider type
        const galleryField = `roles.${providerRole}.gallery`;

        // Add new images to the user's gallery
        await User.findByIdAndUpdate(userId, {
            $push: { [galleryField]: { $each: imagePaths } }
        });

        // Format images with full URLs for response
        const formattedImages = imagePaths.map(path => ({
            path: path,
            url: getFileUrl(path)
        }));

        return res.status(200).json({
            success: true,
            message: imagePaths.length > 1 ? 'Gallery images uploaded successfully' : 'Gallery image uploaded successfully',
            data: formattedImages
        });

    } catch (error) {
        console.error('Error adding gallery image:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to add gallery image',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Get all gallery images for the provider
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getGalleryImages = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const providerRole = user.primary_role;
        const galleryField = `roles.${providerRole}.gallery`;

        // Get gallery images
        const galleryImages = user.roles[providerRole]?.gallery || [];

        // Format images with full URLs for response
        const formattedImages = galleryImages.map((path, index) => ({
            id: index.toString(), // Use index as a simple ID for frontend
            path: path,
            url: getFileUrl(path)
        }));

        return res.status(200).json({
            success: true,
            data: formattedImages
        });

    } catch (error) {
        console.error('Error getting gallery images:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get gallery images',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Delete a gallery image
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const deleteGalleryImage = async (req, res) => {
    try {
        const userId = req.user.id;
        const imageId = req.params.imageId;

        // Get the user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const providerRole = user.primary_role;
        const galleryField = `roles.${providerRole}.gallery`;

        // Get gallery images
        const galleryImages = user.roles[providerRole]?.gallery || [];

        // Check if the image exists (using index as ID)
        const imageIndex = parseInt(imageId);
        if (isNaN(imageIndex) || imageIndex < 0 || imageIndex >= galleryImages.length) {
            return res.status(404).json({
                success: false,
                message: 'Gallery image not found'
            });
        }

        // Get the image path
        const imagePath = galleryImages[imageIndex];

        // Remove image from array
        galleryImages.splice(imageIndex, 1);

        // Update user document
        await User.findByIdAndUpdate(userId, {
            $set: { [galleryField]: galleryImages }
        });

        // Delete the actual file
        deleteFile(imagePath);

        return res.status(200).json({
            success: true,
            message: 'Gallery image deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting gallery image:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete gallery image',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Get gallery images for any provider (public access for tourists)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getPublicGalleryImages = async (req, res) => {
    try {
        const { providerId } = req.params;

        if (!providerId || !mongoose.Types.ObjectId.isValid(providerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid provider ID'
            });
        }

        // Get the user
        const user = await User.findById(providerId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Provider not found'
            });
        }

        const providerRole = user.primary_role;
        
        // Get gallery images
        const galleryImages = user.roles[providerRole]?.gallery || [];

        // Format images with full URLs for response
        const formattedImages = galleryImages.map((path, index) => ({
            id: index.toString(),
            path: path,
            url: getFileUrl(path)
        }));

        return res.status(200).json({
            success: true,
            data: {
                images: formattedImages
            }
        });

    } catch (error) {
        console.error('Error getting public gallery images:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get gallery images',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};