/**
 * Contact Routes
 * Handles contact form submissions and admin operations
 */

import express from 'express';
import {
    submitContactForm,
    getAllContacts,
    getContactById,
    updateContactStatus,
    getContactStats,
    deleteContact
} from '../../controller/contact/contactController.js';
import { verifyToken, isAdmin } from '../../middleware/auth.js';

const router = express.Router();

// Public route - anyone can submit contact form
router.post('/submit', submitContactForm);

// Admin routes - require authentication and admin role
router.get('/all', verifyToken, isAdmin, getAllContacts);
router.get('/stats', verifyToken, isAdmin, getContactStats);
router.get('/:id', verifyToken, isAdmin, getContactById);
router.put('/:id/status', verifyToken, isAdmin, updateContactStatus);
router.delete('/:id', verifyToken, isAdmin, deleteContact);

export default router;
