import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import fs from 'fs';

// Configure Cloudinary (if using cloud storage)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Local storage configuration
const localStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/profiles/';
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `profile-${uniqueSuffix}${ext}`);
  }
});

// Cloudinary storage configuration
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'tourvana/profiles',
    allowed_formats: ['jpg', 'png', 'jpeg', 'gif', 'webp'],
    transformation: [
      { width: 400, height: 400, crop: 'fill', quality: 'auto:good' }
    ],
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Choose storage based on environment
const storage = process.env.USE_CLOUDINARY === 'true' ? cloudinaryStorage : localStorage;

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter,
});

// Middleware for single profile picture upload
export const uploadProfilePicture = upload.single('profile_picture');

// Middleware for multiple document uploads (for provider verification)
export const uploadDocuments = upload.array('documents', 5);

// Helper function to get file URL
export const getFileUrl = (filename) => {
  if (process.env.USE_CLOUDINARY === 'true') {
    return filename; // Cloudinary returns full URL
  } else {
    const baseUrl = process.env.BASE_URL || 'http://localhost:8085';
    return `${baseUrl}/uploads/profiles/${filename}`;
  }
};

// Helper function to delete file
export const deleteFile = async (filename) => {
  try {
    if (process.env.USE_CLOUDINARY === 'true') {
      // Extract public_id from cloudinary URL
      const publicId = filename.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`tourvana/profiles/${publicId}`);
    } else {
      // Delete local file
      const filePath = path.join('uploads/profiles/', path.basename(filename));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (error) {
    console.error('Error deleting file:', error);
  }
};

export default {
  uploadProfilePicture,
  uploadDocuments,
  getFileUrl,
  deleteFile
};