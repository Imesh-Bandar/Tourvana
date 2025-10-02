import jwt from 'jsonwebtoken';
import User from '../models/Auth/User.Model.js';

/**
 * Verify JWT token and extract user information
 */
export const verifyToken = async (req, res, next) => {
    try {
        let token;

        // Check for token in Authorization header
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.substring(7);
        }
        // Check for token in cookies
        else if (req.cookies && req.cookies.auth_token) {
            token = req.cookies.auth_token;
        }

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get full user data from database
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Set user info on request object with multiple ID options for backward compatibility
        req.user = {
            ...user.toObject(),
            userId: user._id.toString(),
            id: user._id.toString(),
            _id: user._id,
            role: user.primary_role,
            primary_role: user.primary_role
        };

        next();
    } catch (error) {
        console.error('Token verification error:', error);
        return res.status(401).json({
            success: false,
            message: 'Invalid token',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Authentication failed'
        });
    }
};

/**
 * Middleware to authorize routes based on user roles
 * @param {...String} roles - Allowed roles for accessing the route
 * @returns {Function} Express middleware function
 */
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Please login to access this resource"
            });
        }

        // Check user's role (either primary_role or role field)
        const userRole = req.user.primary_role || req.user.role;

        if (!roles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: `Role (${userRole}) is not allowed to access this resource`
            });
        }

        next();
    };
};

/**
 * Middleware to restrict access to tourists only
 */
export const isTourist = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Please login to access this resource"
        });
    }

    const userRole = req.user.primary_role || req.user.role;

    if (userRole !== 'tourist') {
        return res.status(403).json({
            success: false,
            message: "Access denied. Only tourists can perform this action."
        });
    }

    next();
};

/**
 * Middleware to restrict access to food providers
 */
export const isFoodProvider = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Please login to access this resource"
        });
    }

    const userRole = req.user.primary_role || req.user.role;

    if (userRole !== 'food_provider') {
        return res.status(403).json({
            success: false,
            message: "Access denied. Only food providers can perform this action."
        });
    }

    next();
};

/**
 * Check if user is a tour guide
 */
export const isTourGuide = (req, res, next) => {
    if (req.user.primary_role !== 'tour_guide') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Only tour guides can perform this action.'
        });
    }
    next();
};

/**
 * Check if user is an event manager
 */
export const isEventManager = (req, res, next) => {
    if (req.user.primary_role !== 'event_manager') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Only event managers can perform this action.'
        });
    }
    next();
};

/**
 * Check if user is a hotel manager
 */
export const isHotelManager = (req, res, next) => {
    if (req.user.primary_role !== 'hotel_manager') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Only hotel managers can perform this action.'
        });
    }
    next();
};

/**
 * Check if user is an admin
 */
export const isAdmin = (req, res, next) => {
    if (req.user.primary_role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Only admins can perform this action.'
        });
    }
    next();
};

export default {
    verifyToken,
    isTourist,
    isFoodProvider,
    isTourGuide,
    isEventManager,
    isHotelManager,
    isAdmin,
    authorizeRoles
};
 