import express from 'express';
import {
  getProfile,
  updateProfile,
  updateRoleProfile,
  uploadProfilePicture as uploadProfilePictureController
} from '../../controller/auth/profile.controller.js';
import { verifyToken } from '../../middleware/Auth/Verfiytoken.js';
import { uploadProfilePicture } from '../../utils/imageUpload.js';

const router = express.Router();

/**
 * @route GET /api/v1/auth/profile
 * @desc Get user profile
 * @access Private
 */
router.get('/', verifyToken, getProfile);

/**
 * @route PUT /api/v1/auth/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/', verifyToken, updateProfile);

/**
 * @route PUT /api/v1/auth/profile/role
 * @desc Update role-specific profile information
 * @access Private
 */
router.put('/role', verifyToken, updateRoleProfile);

/**
 * @route POST /api/v1/auth/profile/upload-picture
 * @desc Upload profile picture
 * @access Private
 */
router.post('/upload-picture', verifyToken, uploadProfilePicture, uploadProfilePictureController);

export default router;