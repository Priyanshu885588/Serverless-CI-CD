const logger = require('../config/logger');

/**
 * Global error handling middleware
 * Catches all errors and returns standardized error responses
 */
function errorHandler(err, req, res, next) {
  // Log the error with full details
  logger.error('Error occurred', {
    requestId: req.requestId,
    error: err.message,
    stack: err.stack,
    method: req.method,
    path: req.path
  });

  // Determine status code
  const statusCode = err.statusCode || err.status || 500;
  
  // Determine error message
  const message = err.message || 'Internal Server Error';

  // Send error response
  res.status(statusCode).json({
    success: false,
    message: message,
    requestId: req.requestId,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}

/**
 * 404 Handler - for routes that don't exist
 */
function notFoundHandler(req, res, next) {
  logger.warn('Route not found', {
    requestId: req.requestId,
    method: req.method,
    path: req.path
  });

  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestId: req.requestId
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
