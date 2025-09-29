import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Directory for storing uploaded profile pictures
const PROFILE_PIC_UPLOAD_DIR = path.resolve('uploads/profile_pictures');

// Ensure the directory exists at runtime
if (!fs.existsSync(PROFILE_PIC_UPLOAD_DIR)) {
  fs.mkdirSync(PROFILE_PIC_UPLOAD_DIR, { recursive: true });
}

// Multer disk storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, PROFILE_PIC_UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // Use user ID if available, otherwise timestamp
    const userId = req.user?._id?.toString() || 'guest';
    const ext = path.extname(file.originalname);
    cb(null, `${userId}_${Date.now()}${ext}`);
  }
});

// Restrict file types to images only
function fileFilter(req, file, cb) {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
}

// File size limit (2 MB)
const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;

// Create upload middleware instance
export const uploadProfilePic = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE_BYTES }
}).single('profile_picture');