/**
 * Upload Controller
 * Handles file uploads for images
 */

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Upload single image
 */
export const uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Get the file path relative to uploads directory
        const filePath = req.file.path.replace(/\\/g, '/');
        
        // Create full URL for the uploaded image
        const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8085}`;
        const imageUrl = `${baseUrl}/${filePath}`;

        res.status(200).json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                imageUrl: imageUrl,
                filename: req.file.filename,
                path: filePath
            }
        });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload image',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Upload failed'
        });
    }
};

/**
 * Upload multiple images
 */
export const uploadMultipleImages = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
        }

        const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8085}`;
        
        const images = req.files.map(file => {
            const filePath = file.path.replace(/\\/g, '/');
            return {
                imageUrl: `${baseUrl}/${filePath}`,
                filename: file.filename,
                path: filePath
            };
        });

        res.status(200).json({
            success: true,
            message: 'Images uploaded successfully',
            data: {
                images: images
            }
        });
    } catch (error) {
        console.error('Error uploading images:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to upload images',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Upload failed'
        });
    }
};

export default {
    uploadImage,
    uploadMultipleImages
};
