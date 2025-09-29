/**
 * Authentication and profile routes
 * Handles user authentication, registration, and profile management
 */

import express from 'express';
import { register, login, logout } from '../../controller/auth/registerLogin.controller.js';
import { forgotPassword, resetPassword } from '../../controller/auth/password.controller.js';
import { getCurrentUser } from '../../controller/auth/user.controller.js';
import { updateProfile, updateRoleInfo, deleteProfilePicture } from '../../controller/auth/profile.controller.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import { 
  uploadProfilePicture, 
  uploadDocuments, 
  processProfilePicture, 
  handleUploadError 
} from '../../middleware/upload.middleware.js';

const router = express.Router();

// Authentication routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Password reset routes
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Profile routes (protected)
router.get('/me', verifyToken, getCurrentUser);
router.put('/profile', 
  verifyToken, 
  uploadProfilePicture,
  handleUploadError,
  processProfilePicture,
  updateProfile
);
router.put('/profile/role-info', 
  verifyToken,
  uploadDocuments,
  handleUploadError,
  updateRoleInfo
);
router.delete('/profile/picture', verifyToken, deleteProfilePicture);

export default router;