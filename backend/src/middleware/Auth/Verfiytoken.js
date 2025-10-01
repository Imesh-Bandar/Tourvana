import jwt from 'jsonwebtoken';
import User from '../../models/Auth/User.Model.js';

// Verify JWT token middleware
export const verifyToken = async (req, res, next) => {
    try {
        let token;

        // Check for token in cookie first
        if (req.cookies && req.cookies.auth_token) {
            token = req.cookies.auth_token;
        }
        // If not in cookie, check Authorization header
        else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Log the decoded token contents
        console.log('Decoded token:', {
            id: decoded.id,
            name: decoded.name,
            role: decoded.role
        });

        // Find user from token - ensure we get ALL fields including password_hash
        const user = await User.findById(decoded.id).select('+password_hash');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated'
            });
        }

        // Log user information for debugging
        console.log('User from DB:', {
            id: user._id,
            role: user.primary_role,
            name: user.name
        });

        // Attach user to request object
        req.user = user;
        req.user.userId = user._id.toString(); // Add userId for backward compatibility
        req.user.id = user._id.toString(); // Add id for backward compatibility
        req.user.role = user.primary_role; // Add role for backward compatibility
        next();
    } catch (error) {
        console.error('Token verification error:', error);
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }
};

// Role-based access control middleware
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        const userRole = req.user.primary_role;

        if (!roles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: `Role (${userRole}) is not allowed to access this resource`
            });
        }

        next();
    };
};

// Admin access middleware
export const isAdmin = (req, res, next) => {
    if (req.user.primary_role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required for this resource'
        });
    }
    next();
};

// Check if tour guide is approved
export const isTourGuideApproved = (req, res, next) => {
    if (req.user.primary_role !== 'tour_guide') {
        return res.status(403).json({
            success: false,
            message: 'This resource is only for tour guides'
        });
    }

    if (req.user.roles.tour_guide.approval_status !== 'approved') {
        return res.status(403).json({
            success: false,
            message: 'Your tour guide account needs approval before accessing this resource'
        });
    }

    next();
};

// Check if event manager is approved
export const isEventManager = (req, res, next) => {
    if (req.user.primary_role !== 'event_manager') {
        return res.status(403).json({
            success: false,
            message: 'This resource is only for event manager'
        });
    }

    if (req.user.roles.tour_guide.approval_status !== 'approved') {
        return res.status(403).json({
            success: false,
            message: 'Your event manager account needs approval before accessing this resource'
        });
    }
    next();
};
// Check if food provider is approved
export const isFoodProviderApproved = (req, res, next) => {
    if (req.user.primary_role !== 'food_provider') {
        return res.status(403).json({
            success: false,
            message: 'This resource is only for food provider'
        });
    }

    if (req.user.roles.food_provider.approval_status !== 'approved') {
        return res.status(403).json({
            success: false,
            message: 'Your food provider account needs approval before accessing this resource'
        });
    }

    next();
};

export const isTourGuide = (req, res, next) => {
    if (req.user.primary_role !== 'tour_guide') {
        return res.status(403).json({
            success: false,
            message: 'This resource is only for tour guides'
        });
    }
    next();
}

// Check if hotel manager is approved
export const isHotelManager = (req, res, next) => {
    if (req.user.primary_role !== 'hotel_manager') {
        return res.status(403).json({
            success: false,
            message: 'This resource is only for hotel manager'
        });
    }
    if (req.user.roles.hotel_manager.approval_status !== 'approved') {
        return res.status(403).json({
            success: false,
            message: 'Your hotel manager account needs approval before accessing this resource'
        });
    }
    next();
};

// Check if user is a customer/tourist
export const isCustomer = (req, res, next) => {
    if (req.user.primary_role !== 'tourist') {
        return res.status(403).json({
            success: false,
            message: 'This resource is only for customers/tourists'
        });
    }
    next();
};

// Validate location parameter
export const validateLocation = (req, res, next) => {
    const { location } = req.query;
    if (location && typeof location !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Location must be a valid string'
        });
    }
    next();
};

// Validate date range parameters
export const validateDateRange = (req, res, next) => {
    const { start_date, end_date } = req.query;

    if (start_date) {
        const startDate = new Date(start_date);
        if (isNaN(startDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid start_date format'
            });
        }
    }

    if (end_date) {
        const endDate = new Date(end_date);
        if (isNaN(endDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: 'Invalid end_date format'
            });
        }
    }

    if (start_date && end_date) {
        const startDate = new Date(start_date);
        const endDate = new Date(end_date);
        if (startDate > endDate) {
            return res.status(400).json({
                success: false,
                message: 'start_date must be before end_date'
            });
        }
    }

    next();
};

// Middleware to protect routes requiring authentication
// Verifies JWT token, extracts user info and adds to request object
export const protect = async (req, res, next) => {
    try {
        let token;

        // Check if token exists in authorization header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            // Extract token from Bearer scheme
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies && req.cookies.token) {
            // Or get token from cookies
            token = req.cookies.token;
        }

        // If no token is found, return unauthorized error
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized to access this route',
            });
        }

        try {
            // Verify the token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find user by ID from decoded token
            const user = await User.findById(decoded.id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found',
                });
            }

            // Add user to request object
            req.user = user;
            next();
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: 'Token is invalid or expired',
            });
        }
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(500).json({
            success: false,
            message: 'Server error in authentication',
        });
    }
};