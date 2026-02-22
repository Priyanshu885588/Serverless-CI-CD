const logger = require('../config/logger');

/**
 * Middleware to log all HTTP requests with latency tracking
 * Logs: method, path, status code, response time, and request ID
 */
function requestLoggerMiddleware(req, res, next) {
  const startTime = Date.now();
  
  // Log incoming request
  logger.info('Incoming request', {
    requestId: req.requestId,
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip
  });

  // Capture the original res.end function
  const originalEnd = res.end;

  // Override res.end to log response details
  res.end = function (chunk, encoding) {
    const endTime = Date.now();
    const latency = endTime - startTime;

    // Log request completion with latency
    logger.info('Request completed', {
      requestId: req.requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      latency: `${latency}ms`,
      latencyMs: latency
    });

    // Call the original res.end
    originalEnd.call(this, chunk, encoding);
  };

  next();
}

module.exports = requestLoggerMiddleware;
