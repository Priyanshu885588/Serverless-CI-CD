/**
 * Helper function to send standardized API responses
 */
function sendSuccess(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    requestId: res.req.requestId
  });
}

/**
 * Helper function to send error responses
 */
function sendError(res, message = 'Error occurred', statusCode = 500, errors = null) {
  const response = {
    success: false,
    message,
    requestId: res.req.requestId
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
}

/**
 * Helper to create error objects
 */
function createError(message, statusCode = 500) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

module.exports = {
  sendSuccess,
  sendError,
  createError
};
