import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../../uploads');
const profilePicsDir = path.join(uploadDir, 'profile-pictures');
const eventImagesDir = path.join(uploadDir, 'event-images');
const hotelImagesDir = path.join(uploadDir, 'hotel-images');
const foodImagesDir = path.join(uploadDir, 'food-images');
const tourImagesDir = path.join(uploadDir, 'tour-images');

[uploadDir, profilePicsDir, eventImagesDir, hotelImagesDir, foodImagesDir, tourImagesDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = profilePicsDir; // default
    
    // Determine upload path based on file type or route
    if (req.route?.path?.includes('profile')) {
      uploadPath = profilePicsDir;
    } else if (req.route?.path?.includes('event')) {
      uploadPath = eventImagesDir;
    } else if (req.route?.path?.includes('hotel')) {
      uploadPath = hotelImagesDir;
    } else if (req.route?.path?.includes('food')) {
      uploadPath = foodImagesDir;
    } else if (req.route?.path?.includes('tour')) {
      uploadPath = tourImagesDir;
    }
    
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: fileFilter
});

// Image processing middleware
const processImage = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    const filePath = req.file.path;
    const processedPath = filePath.replace(path.extname(filePath), '_processed' + path.extname(filePath));
    
    // Process image with sharp
    await sharp(filePath)
      .resize(800, 800, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .jpeg({ quality: 85 })
      .toFile(processedPath);
    
    // Remove original file and rename processed file
    fs.unlinkSync(filePath);
    fs.renameSync(processedPath, filePath);
    
    // Update file path in request
    req.file.filename = path.basename(filePath);
    req.file.path = filePath;
    
    next();
  } catch (error) {
    console.error('Image processing error:', error);
    // If processing fails, continue with original file
    next();
  }
};

// Middleware for single file upload
export const uploadSingle = (fieldName) => [
  upload.single(fieldName),
  processImage
];

// Middleware for multiple file upload
export const uploadMultiple = (fieldName, maxCount = 5) => [
  upload.array(fieldName, maxCount),
  processImage
];

// Helper function to get file URL
export const getFileUrl = (filename, type = 'profile') => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:8085';
  return `${baseUrl}/uploads/${type}/${filename}`;
};

// Helper function to delete file
export const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

// Error handling middleware
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum allowed is 5.'
      });
    }
  }
  
  if (error.message === 'Only image files are allowed!') {
    return res.status(400).json({
      success: false,
      message: 'Only image files are allowed!'
    });
  }
  
  next(error);
};

export default upload;