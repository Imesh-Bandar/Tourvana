import express from 'express';
import { uploadSingle, handleUploadError } from '../../utils/filupload.js';
import { registerValidation, validate } from '../../utils/validator.js';
import User from '../../models/Auth/User.Model.js';
import crypto from 'crypto';

const router = express.Router();

/**
 * @route POST /api/v1/auth/register-with-picture
 * @desc Register a new user with profile picture
 * @access Public
 */
router.post('/register-with-picture', uploadSingle('profilePicture'), handleUploadError, async (req, res) => {
    try {
        const {
            name, email, password, role, contact_number,
            tour_guide, food_provider, event_manager, hotel_manager, tourist
        } = req.body;

        // Validate required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, password, and role are required'
            });
        }

        // Convert email to lowercase to ensure case-insensitive uniqueness
        const normalizedEmail = email.toLowerCase();

        console.log(`Registering user with role: ${role}`);

        // Check if email already exists (case-insensitive)
        const existingUser = await User.findOne({ email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Handle profile picture
        let profilePictureUrl = '';
        if (req.file) {
            profilePictureUrl = `/uploads/profile-pictures/${req.file.filename}`;
        }

        // Create new user with basic information
        const newUser = new User({
            name,
            email: normalizedEmail,
            password_hash: password, // Will be hashed by pre-save hook
            contact_number,
            primary_role: role,
            verification_status: role === 'tourist' ? 'verified' : 'pending',
            profile_picture: profilePictureUrl,
            last_login: new Date(),
            created_at: new Date(),
            roles: initializeDefaultRoles()
        });

        console.log(`User primary_role before save: ${newUser.primary_role}`);

        // Populate role-specific data based on selected role
        populateRoleSpecificData(newUser, role, {
            tour_guide, food_provider, event_manager, hotel_manager, tourist
        });

        // Generate email verification token (24 hour expiry)
        const verificationToken = crypto.randomBytes(32).toString('hex');
        newUser.email_verification_token = verificationToken;
        newUser.email_verification_expires = Date.now() + 24 * 60 * 60 * 1000;

        await newUser.save();

        // Verify role was saved correctly by retrieving the user from DB
        const savedUser = await User.findById(newUser._id);
        console.log(`User after save - primary_role: ${savedUser.primary_role}`);

        // Generate JWT token for authentication
        const token = newUser.generateAuthToken();

        // Store token in secure HTTP-only cookie
        setAuthCookie(res, token);

        // Prepare response object with essential user data including role
        const userResponse = {
            id: newUser._id.toString(),
            name: newUser.name,
            email: newUser.email,
            role: newUser.primary_role,
            contact_number: newUser.contact_number,
            verification_status: newUser.verification_status,
            profile_picture: newUser.profile_picture
        };

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: userResponse
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred',
            details: error.errors || error.errInfo
        });
    }
});

/**
 * Initialize default role schemas for a new user
 * @returns {Object} Default roles object
 */
function initializeDefaultRoles() {
    return {
        tourist: {
            nationality: '',
            preferred_language: '',
            interests: [],
            registration_date: new Date()
        },
        tour_guide: {
            experience_level: 'beginner',
            bio: '',
            languages_spoken: ['English'],
            license_number: 'N/A',
            verification_documents: [],
            hourly_rate: 0,
            specializations: []
        },
        food_provider: {
            business_name: 'N/A',
            description: '',
            cuisine_type: [],
            license_number: 'N/A',
            delivery_areas: []
        },
        event_manager: {
            organization_name: 'N/A',
            description: '',
            license_number: 'N/A',
            event_categories: []
        },
        hotel_manager: {
            hotel_name: 'N/A',
            description: '',
            license_number: 'N/A',
            facilities: []
        }
    };
}

/**
 * Populate role-specific data based on user role
 * @param {Object} user - User document
 * @param {String} role - Primary role
 * @param {Object} roleData - Role-specific data
 */
function populateRoleSpecificData(user, role, roleData) {
    switch (role) {
        case 'admin':
            user.roles.admin = {
                admin_level: roleData.admin?.admin_level || 'basic',
                assigned_at: new Date()
            };
            break;

        case 'tour_guide':
            if (roleData.tour_guide) {
                user.roles.tour_guide = {
                    experience_level: roleData.tour_guide.experience_level || 'beginner',
                    bio: roleData.tour_guide.bio || '',
                    languages_spoken: roleData.tour_guide.languages_spoken?.length ?
                        roleData.tour_guide.languages_spoken : ['English'],
                    license_number: roleData.tour_guide.license_number || 'Pending',
                    specializations: roleData.tour_guide.specializations || [],
                    hourly_rate: roleData.tour_guide.hourly_rate || 0,
                    verification_documents: roleData.tour_guide.verification_documents || []
                };
            }
            break;

        case 'food_provider':
            if (roleData.food_provider) {
                user.roles.food_provider = {
                    business_name: roleData.food_provider.business_name || 'Unnamed Business',
                    description: roleData.food_provider.description || '',
                    cuisine_type: roleData.food_provider.cuisine_type || [],
                    license_number: roleData.food_provider.license_number || 'Pending',
                    delivery_areas: roleData.food_provider.delivery_areas || []
                };
            }
            break;

        case 'event_manager':
            if (roleData.event_manager) {
                user.roles.event_manager = {
                    organization_name: roleData.event_manager.organization_name || 'Unnamed Organization',
                    description: roleData.event_manager.description || '',
                    license_number: roleData.event_manager.license_number || 'Pending',
                    event_categories: roleData.event_manager.event_categories || []
                };
            }
            break;

        case 'hotel_manager':
            if (roleData.hotel_manager) {
                user.roles.hotel_manager = {
                    hotel_name: roleData.hotel_manager.hotel_name || 'Unnamed Hotel',
                    description: roleData.hotel_manager.description || '',
                    license_number: roleData.hotel_manager.license_number || 'Pending',
                    facilities: roleData.hotel_manager.facilities || []
                };
            }
            break;

        case 'tourist':
        default:
            if (roleData.tourist) {
                user.roles.tourist = {
                    nationality: roleData.tourist.nationality || '',
                    preferred_language: roleData.tourist.preferred_language || '',
                    interests: roleData.tourist.interests || [],
                    registration_date: new Date()
                };
            }
            break;
    }
}

/**
 * Set authentication cookie with JWT token
 * @param {Object} res - Express response object
 * @param {String} token - JWT token
 */
function setAuthCookie(res, token) {
    res.cookie('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'strict'
    });
}

export default router;