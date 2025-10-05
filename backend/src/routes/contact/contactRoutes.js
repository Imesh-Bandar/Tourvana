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
    deleteContact,
    getContactStats
} from '../../controller/contact/contactController.js';
import { verifyToken } from '../../middleware/auth.js';

const router = express.Router();

// Public route - anyone can submit contact form
router.post('/submit', submitContactForm);

// Admin routes - require authentication and admin role
router.get('/all', verifyToken, getAllContacts);
router.get('/stats', verifyToken, getContactStats);
router.get('/:id', verifyToken, getContactById);
router.put('/:id/status', verifyToken, updateContactStatus);
router.delete('/:id', verifyToken, deleteContact);

export default router;
