const { v4: uuidv4 } = require('uuid');

/**
 * Middleware to generate and attach a unique request ID to each request
 * This ID is used for tracking requests across logs
 */
function requestIdMiddleware(req, res, next) {
  // Generate unique request ID
  const requestId = uuidv4();
  
  // Attach to request object
  req.requestId = requestId;
  
  // Add to response headers for client tracking
  res.setHeader('X-Request-ID', requestId);
  
  next();
}

module.exports = requestIdMiddleware;
