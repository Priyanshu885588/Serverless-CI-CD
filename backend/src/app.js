const express = require('express');
const cors = require('cors');
const config = require('./config/env');
const logger = require('./config/logger');
const requestIdMiddleware = require('./middleware/requestId');
const requestLoggerMiddleware = require('./middleware/requestLogger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Import routes
const hospitalRoutes = require('./routes/hospital.routes');
const doctorRoutes = require('./routes/doctor.routes');
const patientRoutes = require('./routes/patient.routes');
const appointmentRoutes = require('./routes/appointment.routes');

/**
 * Create and configure Express application
 */
function createApp() {
  const app = express();

  // Middleware
  app.use(cors()); // Enable CORS
  app.use(express.json()); // Parse JSON bodies
  app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
  
  // Custom middleware
  app.use(requestIdMiddleware); // Add request ID to each request
  app.use(requestLoggerMiddleware); // Log all requests with latency

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      success: true,
      message: 'Hospital Appointment System API is running',
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv
    });
  });

  // API Routes
  app.use('/api/hospitals', hospitalRoutes);
  app.use('/api/doctors', doctorRoutes);
  app.use('/api/patients', patientRoutes);
  app.use('/api/appointments', appointmentRoutes);

  // 404 handler - must be after all routes
  app.use(notFoundHandler);

  // Global error handler - must be last
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
