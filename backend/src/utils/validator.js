import { body, validationResult } from 'express-validator';

// Validation middleware
export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
};

// Registration validation rules
export const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),

    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email'),

    body('password').notEmpty().withMessage('Password is required')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
        .withMessage('Password must contain uppercase, lowercase, number and special character'),

    body('role').notEmpty().withMessage('Role is required')
        .isIn(['tourist', 'tour_guide', 'food_provider', 'event_manager', 'hotel_manager', 'admin'])
        .withMessage('Invalid role specified'),

    // Role-specific validations
    body('contact_number').optional()
        .matches(/^\+?[1-9]\d{1,14}$/).withMessage('Please provide a valid phone number'),

    // Tourist validations - making all fields optional
    body('tourist.nationality').optional(),
    body('tourist.preferred_language').optional(),
    body('tourist.interests').optional().isArray().withMessage('Interests must be an array'),

    // Tour guide validations
    body('tour_guide.experience_level').if(body('role').equals('tour_guide'))
        .notEmpty().withMessage('Experience level is required for tour guides')
        .isIn(['beginner', 'intermediate', 'expert', 'master'])
        .withMessage('Invalid experience level'),

    body('tour_guide.bio').if(body('role').equals('tour_guide'))
        .isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters'),

    body('tour_guide.languages_spoken').if(body('role').equals('tour_guide'))
        .isArray().withMessage('Languages spoken must be an array'),

    // Food provider validations
    body('food_provider.business_name').if(body('role').equals('food_provider'))
        .notEmpty().withMessage('Business name is required for food providers'),

    // Event manager validations
    body('event_manager.organization_name').if(body('role').equals('event_manager'))
        .notEmpty().withMessage('Organization name is required for event managers'),

    // Hotel manager validations
    body('hotel_manager.hotel_name').if(body('role').equals('hotel_manager'))
        .notEmpty().withMessage('Hotel name is required for hotel managers'),
];

// Login validation rules
export const loginValidation = [
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email'),

    body('password').notEmpty().withMessage('Password is required'),
];

// Password reset validation rules
export const forgotPasswordValidation = [
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Please provide a valid email'),
];

// Reset password validation rules
export const resetPasswordValidation = [
    body('password').notEmpty().withMessage('Password is required')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
        .withMessage('Password must contain uppercase, lowercase, number and special character'),

    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Passwords do not match');
        }
        return true;
    }),
];

// Tour guide approval/rejection validation
export const tourGuideApprovalValidation = [
    body('status').notEmpty().withMessage('Status is required')
        .isIn(['approved', 'rejected']).withMessage('Status must be either approved or rejected'),

    body('rejectionReason').if(body('status').equals('rejected'))
        .notEmpty().withMessage('Rejection reason is required when rejecting an application'),
];

// Food provider approval/rejection validation
export const foodProviderApprovalValidation = [
    body('status').notEmpty().withMessage('Status is required')
        .isIn(['approved', 'rejected']).withMessage('Status must be either approved or rejected'),

    body('rejectionReason').if(body('status').equals('rejected'))
        .notEmpty().withMessage('Rejection reason is required when rejecting an application'),
];
/**
 * Validation rules for editing user profile
 */
export const editProfileValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),

    body('phone')
        .optional()
        .trim()
        .matches(/^\+?[0-9]{10,15}$/)
        .withMessage('Please provide a valid phone number'),

    body('address')
        .optional()
        .trim()
        .isLength({ min: 5, max: 200 })
        .withMessage('Address must be between 5 and 200 characters'),

    body('profile_picture')
        .optional()
        .isURL()
        .withMessage('Profile picture must be a valid URL')
];