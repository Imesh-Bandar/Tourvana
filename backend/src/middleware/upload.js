/**
 * File upload middleware using multer
 * Handles image uploads for user profiles and tour guide documents
 */

import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads/';
const profileDir = 'uploads/profiles/';
const documentsDir = 'uploads/documents/';
const servicesDir = 'uploads/services/';
const galleryDir = 'uploads/gallery/';

// Ensure directories exist
[uploadDir, profileDir, documentsDir, servicesDir, galleryDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath = profileDir; // default to profiles

        // Determine upload path based on file field name
        if (file.fieldname === 'verification_documents') {
            uploadPath = documentsDir;
        } else if (file.fieldname === 'profile_picture') {
            uploadPath = profileDir;
        } else if (file.fieldname === 'service_image' || file.fieldname === 'service_images') {
            uploadPath = servicesDir;
        } else if (file.fieldname === 'gallery_image' || file.fieldname === 'gallery_images') {
            uploadPath = galleryDir;
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Create unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const name = file.fieldname + '-' + uniqueSuffix + ext;
        cb(null, name);
    }
});

// File filter for images
const imageFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
    }
};

// File filter for documents (images and PDFs)
const documentFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
        'application/pdf'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images (JPEG, PNG, GIF, WebP) and PDF files are allowed.'), false);
    }
};

// Multer configurations
const profileUpload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: imageFilter
});

const documentUpload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit for documents
    },
    fileFilter: documentFilter
});

// Middleware functions
export const uploadProfilePicture = profileUpload.single('profile_picture');
export const uploadVerificationDocuments = documentUpload.array('verification_documents', 5); // Max 5 documents

// Service image upload middleware
export const uploadServiceImage = profileUpload.single('service_image');
export const uploadServiceImages = profileUpload.array('service_images', 10); // Max 10 service images

// Gallery image upload middleware
export const uploadGalleryImage = profileUpload.single('gallery_image');
export const uploadGalleryImages = profileUpload.array('gallery_images', 20); // Max 20 gallery images

export const uploadMultiple = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
    fileFilter: documentFilter
}).fields([
    { name: 'profile_picture', maxCount: 1 },
    { name: 'verification_documents', maxCount: 5 },
    { name: 'service_images', maxCount: 10 },
    { name: 'gallery_images', maxCount: 20 }
]);

// Error handling middleware
export const handleUploadError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'File too large. Maximum size allowed is 10MB.'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                success: false,
                message: 'Too many files. Maximum 5 documents allowed.'
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                message: 'Unexpected file field.'
            });
        }
    }

    if (error.message.includes('Invalid file type')) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: 'File upload error',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Upload failed'
    });
};

// Utility function to delete file
export const deleteFile = (filePath) => {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            return true;
        }
    } catch (error) {
        console.error('Error deleting file:', error);
    }
    return false;
};

// Utility function to get file URL
export const getFileUrl = (filePath) => {
    if (!filePath) return '';

    // Convert file path to URL
    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 8085}`;
    return `${baseUrl}/${filePath.replace(/\\/g, '/')}`;
};

export default {
    uploadProfilePicture,
    uploadVerificationDocuments,
    uploadServiceImage,
    uploadServiceImages,
    uploadGalleryImage,
    uploadGalleryImages,
    uploadMultiple,
    handleUploadError,
    deleteFile,
    getFileUrl
};