import jwt from 'jsonwebtoken';
import User from '../models/Auth/User.Model.js';

/**
 * Verify JWT token and extract user information
 */
export const verifyToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '') || req.cookies.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

        // Fetch user details
        const user = await User.findById(decoded.userId || decoded.id).select('-password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid token. User not found.'
            });
        }

        if (!user.is_active) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated.'
            });
        }

        // Add user to request
        req.user = {
            userId: user._id,
            id: user._id,
            _id: user._id,
            email: user.email,
            name: user.name,
            role: user.primary_role,
            primary_role: user.primary_role,
            roles: user.roles
        };

        next();
    } catch (error) {
        console.error('Token verification error:', error);

        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Invalid token.'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Token verification failed.'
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
