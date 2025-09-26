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

    // If token is not found, send error response
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.' // Changed error message for clarity
      });
    }

    // Verify token using JWT secret (added JWT token validation)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Log the decoded token contents for debugging
    console.log('Decoded token:', {
      id: decoded.id,
      name: decoded.name,
      role: decoded.role
    });

    // Find the user from the token and ensure we retrieve the password_hash field
    const user = await User.findById(decoded.id).select('+password_hash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found' // Changed message to provide better user context
      });
    }

    // If the account is deactivated, prevent access
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated' // Adjusted message to handle account status check
      });
    }

    // Attach user to the request object for use in further routes
    req.user = user;
    next(); // Proceed to the next middleware or route handler
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({
      success: false,
      message: 'Invalid token' // Clear error message indicating invalid token
    });
  }
};

// Role-based access control middleware (allows multiple roles)
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user.primary_role;

    // Check if the user's role matches any of the allowed roles
    if (!roles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Role (${userRole}) is not allowed to access this resource` // Added detailed role restriction message
      });
    }

    next(); // Proceed to the next middleware or route handler
  };
};

// Admin access middleware
export const isAdmin = (req, res, next) => {
  if (req.user.primary_role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access required for this resource' // Adjusted error message for better understanding
    });
  }
  next(); // Proceed if the user is an admin
};

// Hotel Manager access middleware (added to control hotel manager access)
export const isHotelManager = (req, res, next) => {
  if (req.user.primary_role !== 'hotel_manager') {
    return res.status(403).json({
      success: false,
      message: 'Hotel Manager access required for this resource' // Specific role check for hotel managers
    });
  }
  next(); // Proceed if the user is a hotel manager
};

// Tour Guide approval middleware (added for checking if tour guide is approved)
export const isTourGuideApproved = (req, res, next) => {
  if (req.user.primary_role !== 'tour_guide') {
    return res.status(403).json({
      success: false,
      message: 'This resource is only for tour guides' // Added check to allow only tour guides
    });
  }

  // Check the approval status of the tour guide
  if (req.user.roles.tour_guide.approval_status !== 'approved') {
    return res.status(403).json({
      success: false,
      message: 'Your tour guide account needs approval before accessing this resource' // Approval status check for tour guides
    });
  }

  next(); // Proceed if the tour guide is approved
};

// Food Provider access middleware (added to manage food provider routes)
export const isFoodProvider = (req, res, next) => {
  if (req.user.primary_role !== 'food_provider') {
    return res.status(403).json({
      success: false,
      message: 'Food Provider access required for this resource' // Check for food provider role
    });
  }
  next(); // Proceed if the user is a food provider
};

// Event Manager access middleware (added to manage event manager routes)
export const isEventManager = (req, res, next) => {
  if (req.user.primary_role !== 'event_manager') {
    return res.status(403).json({
      success: false,
      message: 'Event Manager access required for this resource' // Check for event manager role
    });
  }
  next(); // Proceed if the user is an event manager
};

// Check if user has `verified` status (added for verified users only)
export const isVerified = (req, res, next) => {
  if (req.user.verification_status !== 'verified') {
    return res.status(403).json({
      success: false,
      message: 'User account is not verified yet' // Added check to ensure the user is verified
    });
  }
  next(); // Proceed if the user is verified
};

// Additional role-specific middleware (you can add other roles similarly)
export const isTourist = (req, res, next) => {
  if (req.user.primary_role !== 'tourist') {
    return res.status(403).json({
      success: false,
      message: 'Tourist access required for this resource' // Specific role check for tourists
    });
  }
  next(); // Proceed if the user is a tourist
};

