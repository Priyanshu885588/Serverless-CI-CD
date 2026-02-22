const createApp = require('./app');
const { initializeDatabase } = require('./config/database');
const config = require('./config/env');
const logger = require('./config/logger');

/**
 * Start the server
 */
async function startServer() {
  try {
    // Initialize database
    logger.info('Initializing database...');
    await initializeDatabase();
    logger.info('Database initialized successfully');

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server started successfully`, {
        port: config.port,
        environment: config.nodeEnv,
        nodeVersion: process.version
      });
      console.log('='.repeat(60));
      console.log(`🏥 Hospital Appointment System API`);
      console.log('='.repeat(60));
      console.log(`🚀 Server running on: http://localhost:${config.port}`);
      console.log(`📊 Environment: ${config.nodeEnv}`);
      console.log(`🔍 Health Check: http://localhost:${config.port}/health`);
      console.log(`📝 Logs: ./logs/app.log`);
      console.log('='.repeat(60));
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT signal received: closing HTTP server');
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

// Start the server
startServer();
