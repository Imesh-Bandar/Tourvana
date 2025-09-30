/**
 * Authentication controller for user registration and login
 * Handles user creation, verification, and authentication
 */

import User from '../../models/Auth/User.Model.js';
import crypto from 'crypto';
import { sendEmail } from '../../mail/email.js';

/**
 * Register a new user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const register = async (req, res) => {
    try {
        // Parse role-specific data if it comes as JSON strings (from FormData)
        let parsedBody = { ...req.body };
        
        // Parse JSON strings for role-specific data
        ['tour_guide', 'food_provider', 'event_manager', 'hotel_manager', 'tourist'].forEach(roleKey => {
            if (parsedBody[roleKey] && typeof parsedBody[roleKey] === 'string') {
                try {
                    parsedBody[roleKey] = JSON.parse(parsedBody[roleKey]);
                } catch (e) {
                    console.error(`Failed to parse ${roleKey} data:`, e);
                }
            }
        });

        const {
            name, email, password, role, contact_number,
            tour_guide, food_provider, event_manager, hotel_manager, tourist
        } = parsedBody;

        // Convert email to lowercase to ensure case-insensitive uniqueness
        const normalizedEmail = email.toLowerCase();

        console.log(`Registering user with role: ${role}`); // Log incoming role
        console.log('Request body keys:', Object.keys(req.body));
        console.log('Request files:', req.files ? Object.keys(req.files) : 'No files');
        if (req.files && req.files.verification_documents) {
            console.log('Verification documents count:', req.files.verification_documents.length);
        }

        // Check if email already exists (case-insensitive)
        const existingUser = await User.findOne({ email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Create new user with basic information
        const newUser = new User({
            name,
            email: normalizedEmail, // Store email in lowercase
            password_hash: password, // Will be hashed by pre-save hook
            contact_number,
            primary_role: role, // Explicitly set primary_role
            // Auto-verify tourists, others need verification
            verification_status: role === 'tourist' ? 'verified' : 'pending',
            profile_picture: '',
            last_login: new Date(),
            created_at: new Date(), // Explicitly set created_at field
            // Initialize roles schema with default values
            roles: initializeDefaultRoles()
        });

        // Double check that primary_role is set before saving
        console.log(`User primary_role before save: ${newUser.primary_role}`);

        // Handle file uploads if present
        let uploadedFiles = [];
        if (req.files && req.files.verification_documents) {
            uploadedFiles = req.files.verification_documents.map(file => ({
                filename: file.filename,
                originalname: file.originalname,
                path: file.path,
                mimetype: file.mimetype,
                size: file.size
            }));
            console.log(`Uploaded ${uploadedFiles.length} verification documents`);
        }

        // Populate role-specific data based on selected role
        populateRoleSpecificData(newUser, role, {
            tour_guide, food_provider, event_manager, hotel_manager, tourist
        }, uploadedFiles);

        // Generate email verification token (24 hour expiry)
        const verificationToken = crypto.randomBytes(32).toString('hex');
        newUser.email_verification_token = verificationToken;
        newUser.email_verification_expires = Date.now() + 24 * 60 * 60 * 1000;

        await newUser.save();

        // Verify role was saved correctly by retrieving the user from DB
        const savedUser = await User.findById(newUser._id);
        console.log(`User after save - primary_role: ${savedUser.primary_role}`);

        // Send verification email
        try {
            const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
            await sendEmail({
                to: newUser.email,
                subject: 'Verify Your Email - Welcome to Touvana',
                template: 'email_verification',
                data: {
                    name: newUser.name,
                    verification_url: verificationUrl,
                    role: role
                }
            });
            console.log('Verification email sent successfully');
        } catch (emailError) {
            console.error('Failed to send verification email:', emailError);
            // Don't fail registration if email fails
        }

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
            verification_status: newUser.verification_status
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
};

/**
 * Authenticate and login a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * 
 * 
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Convert email to lowercase and use case-insensitive search
        const normalizedEmail = email.toLowerCase();

        // Find user by email (case-insensitive) and explicitly select the password_hash field
        const user = await User.findOne({
            email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') }
        }).select('+password_hash'); // Explicitly include password_hash field

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Log for debugging
        console.log('User found, has password_hash:', !!user.password_hash);

        // Verify password with better error handling
        try {
            const isMatch = await user.comparePassword(password);

            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid email or password'
                });
            }
        } catch (passwordError) {
            console.error('Password comparison error:', passwordError);
            return res.status(500).json({
                success: false,
                message: 'Authentication error',
                error: process.env.NODE_ENV === 'development' ? passwordError.message : 'An error occurred during authentication'
            });
        }

        // Check if account is active
        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Your account is deactivated. Please contact support.'
            });
        }

        // Generate authentication token
        const token = user.generateAuthToken();

        // Store token in secure cookie
        setAuthCookie(res, token);

        // Update last login timestamp
        await user.updateLastLogin();

        // Prepare response with user information in the requested format
        const userRole = user.primary_role || user.primaryRole;
        const userResponse = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: userRole
        };

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token, // For compatibility
            user: userResponse
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Log out a user by clearing auth cookie
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const logout = (req, res) => {
    // Clear authentication cookie
    res.clearCookie('auth_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    });

    res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });
};

/**
 * Initialize default role schemas for a new user
 * @returns {Object} Default roles object
 */
function initializeDefaultRoles() {
    return {
        // Tourist role defaults
        tourist: {
            nationality: '',
            preferred_language: '',
            interests: [],
            registration_date: new Date()
        },
        // Tour guide role defaults
        tour_guide: {
            experience_level: 'beginner',
            bio: '',
            languages_spoken: ['English'],
            license_number: 'N/A',
            verification_documents: [],
            hourly_rate: 0,
            specializations: []
        },
        // Food provider role defaults
        food_provider: {
            business_name: 'N/A',
            description: '',
            cuisine_type: [],
            license_number: 'N/A',
            delivery_areas: []
        },
        // Event manager role defaults
        event_manager: {
            organization_name: 'N/A',
            description: '',
            license_number: 'N/A',
            event_categories: []
        },
        // Hotel manager role defaults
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
 * @param {Array} uploadedFiles - Array of uploaded files
 */
function populateRoleSpecificData(user, role, roleData, uploadedFiles = []) {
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
                    verification_documents: uploadedFiles.length > 0 ? uploadedFiles : []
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
                    delivery_areas: roleData.food_provider.delivery_areas || [],
                    verification_documents: uploadedFiles.length > 0 ? uploadedFiles : []
                };
            }
            break;

        case 'event_manager':
            if (roleData.event_manager) {
                user.roles.event_manager = {
                    organization_name: roleData.event_manager.organization_name || 'Unnamed Organization',
                    description: roleData.event_manager.description || '',
                    license_number: roleData.event_manager.license_number || 'Pending',
                    event_categories: roleData.event_manager.event_categories || [],
                    verification_documents: uploadedFiles.length > 0 ? uploadedFiles : []
                };
            }
            break;

        case 'hotel_manager':
            if (roleData.hotel_manager) {
                user.roles.hotel_manager = {
                    hotel_name: roleData.hotel_manager.hotel_name || 'Unnamed Hotel',
                    description: roleData.hotel_manager.description || '',
                    license_number: roleData.hotel_manager.license_number || 'Pending',
                    facilities: roleData.hotel_manager.facilities || [],
                    verification_documents: uploadedFiles.length > 0 ? uploadedFiles : []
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
 * Verify user email with token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: 'Verification token is required'
            });
        }

        // Find user with valid verification token
        const user = await User.findOne({
            email_verification_token: token,
            email_verification_expires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired verification token'
            });
        }

        // Update user verification status
        user.verification_status = 'verified';
        user.email_verification_token = undefined;
        user.email_verification_expires = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Email verified successfully. You can now access all features.',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.primary_role,
                    verification_status: user.verification_status
                }
            }
        });

    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Email verification failed',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

/**
 * Resend verification email
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase(),
            verification_status: { $ne: 'verified' }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found or already verified'
            });
        }

        // Generate new verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');
        user.email_verification_token = verificationToken;
        user.email_verification_expires = Date.now() + 24 * 60 * 60 * 1000;
        await user.save();

        // Send verification email
        try {
            const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
            await sendEmail({
                to: user.email,
                subject: 'Verify Your Email - Touvana',
                template: 'email_verification',
                data: {
                    name: user.name,
                    verification_url: verificationUrl,
                    role: user.primary_role
                }
            });

            res.status(200).json({
                success: true,
                message: 'Verification email sent successfully'
            });
        } catch (emailError) {
            console.error('Failed to resend verification email:', emailError);
            res.status(500).json({
                success: false,
                message: 'Failed to send verification email'
            });
        }

    } catch (error) {
        console.error('Resend verification email error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to resend verification email',
            error: process.env.NODE_ENV === 'development' ? error.message : 'An error occurred'
        });
    }
};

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

