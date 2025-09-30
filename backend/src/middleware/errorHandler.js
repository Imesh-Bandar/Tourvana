/**
 * Centralized Error Handling Middleware
 */

// Custom error class
export class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    Error.captureStackTrace(this, this.constructor);
  }
}

// Async error wrapper
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// MongoDB error handlers
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

const handleDuplicateFieldsDB = (err) => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `Duplicate field value: ${value}. Please use another value!`;
  return new AppError(message, 400);
};

const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new AppError(message, 400);
};

const handleJWTError = () =>
  new AppError('Invalid token. Please log in again!', 401);

const handleJWTExpiredError = () =>
  new AppError('Your token has expired! Please log in again.', 401);

const handleMongoNetworkError = () =>
  new AppError('Database connection failed. Please try again later.', 503);

const handleMongoTimeoutError = () =>
  new AppError('Database operation timed out. Please try again.', 503);

// Send error response in development
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    success: false,
    error: err,
    message: err.message,
    stack: err.stack
  });
};

// Send error response in production
const sendErrorProd = (err, res) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  } else {
    // Programming or other unknown error: don't leak error details
    console.error('ERROR 💥', err);
    res.status(500).json({
      success: false,
      message: 'Something went wrong!'
    });
  }
};

// Global error handling middleware
export const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    // Handle specific MongoDB errors
    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = handleJWTError();
    if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();
    if (error.name === 'MongoNetworkError') error = handleMongoNetworkError();
    if (error.name === 'MongoTimeoutError') error = handleMongoTimeoutError();

    sendErrorProd(error, res);
  }
};

// Validation helpers
export const validatePagination = (page, limit, maxLimit = 50) => {
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(maxLimit, Math.max(1, parseInt(limit) || 10));
  
  return { pageNum, limitNum };
};

export const validateNumericRange = (min, max, fieldName) => {
  if (min && (isNaN(parseFloat(min)) || parseFloat(min) < 0)) {
    throw new AppError(`Invalid ${fieldName}_min parameter. Must be a positive number.`, 400);
  }
  
  if (max && (isNaN(parseFloat(max)) || parseFloat(max) < 0)) {
    throw new AppError(`Invalid ${fieldName}_max parameter. Must be a positive number.`, 400);
  }
  
  if (min && max && parseFloat(min) > parseFloat(max)) {
    throw new AppError(`${fieldName}_min cannot be greater than ${fieldName}_max.`, 400);
  }
  
  return {
    min: min ? parseFloat(min) : undefined,
    max: max ? parseFloat(max) : undefined
  };
};

export const validateSortParams = (sort, order, validSortFields) => {
  const validOrders = ['asc', 'desc'];
  
  if (sort && !validSortFields.includes(sort)) {
    throw new AppError(`Invalid sort field. Must be one of: ${validSortFields.join(', ')}`, 400);
  }
  
  if (order && !validOrders.includes(order)) {
    throw new AppError('Invalid order parameter. Must be "asc" or "desc".', 400);
  }
  
  return { sort: sort || 'createdAt', order: order || 'desc' };
};

export const validateObjectId = (id, fieldName = 'ID') => {
  const mongoose = require('mongoose');
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${fieldName} format.`, 400);
  }
};

// Response helpers
export const sendSuccessResponse = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

export const sendPaginatedResponse = (res, items, pagination, message = 'Success') => {
  res.json({
    success: true,
    message,
    data: {
      items,
      pagination: {
        ...pagination,
        has_next_page: pagination.current_page < pagination.total_pages,
        has_prev_page: pagination.current_page > 1
      }
    }
  });
};