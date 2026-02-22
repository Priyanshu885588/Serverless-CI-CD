const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const config = require('./env');
const logger = require('./logger');

let db = null;

/**
 * Initialize database connection
 */
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    try {
      const dbPath = path.resolve(config.databasePath);
      logger.info(`Initializing database at: ${dbPath}`);
      
      db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          logger.error('Failed to connect to database', { error: err.message });
          reject(err);
          return;
        }
        
        // Enable foreign keys
        db.run('PRAGMA foreign_keys = ON', (err) => {
          if (err) {
            logger.error('Failed to enable foreign keys', { error: err.message });
            reject(err);
            return;
          }
          
          // Create tables
          createTables()
            .then(() => {
              logger.info('Database initialized successfully');
              resolve(db);
            })
            .catch(reject);
        });
      });
    } catch (error) {
      logger.error('Failed to initialize database', { error: error.message });
      reject(error);
    }
  });
}

/**
 * Create all database tables
 */
function createTables() {
  return new Promise((resolve, reject) => {
    const tables = [
      // Hospitals table
      `CREATE TABLE IF NOT EXISTS hospitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        address TEXT NOT NULL,
        city TEXT NOT NULL,
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      // Doctors table
      `CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        degree TEXT NOT NULL,
        specialization TEXT NOT NULL,
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
      )`,
      
      // Patients table
      `CREATE TABLE IF NOT EXISTS patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        age INTEGER,
        gender TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      // Appointments table
      `CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        doctor_id INTEGER NOT NULL,
        hospital_id INTEGER NOT NULL,
        appointment_date TEXT NOT NULL,
        appointment_time TEXT NOT NULL,
        status TEXT DEFAULT 'scheduled',
        summary TEXT,
        prescription TEXT,
        parent_appointment_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id),
        FOREIGN KEY (doctor_id) REFERENCES doctors(id),
        FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
        FOREIGN KEY (parent_appointment_id) REFERENCES appointments(id)
      )`
    ];

    // Create indexes for better performance
    const indexes = [
      `CREATE INDEX IF NOT EXISTS idx_doctors_hospital ON doctors(hospital_id)`,
      `CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id)`,
      `CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id)`,
      `CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date)`,
      `CREATE INDEX IF NOT EXISTS idx_appointments_parent ON appointments(parent_appointment_id)`
    ];

    // Execute all table and index creations
    db.serialize(() => {
      tables.forEach(sql => {
        db.run(sql);
      });

      indexes.forEach(sql => {
        db.run(sql);
      });
      
      logger.info('Database tables created successfully');
      resolve();
    });
  });
}

/**
 * Get database instance
 */
function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

/**
 * Close database connection
 */
function closeDatabase() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          logger.error('Error closing database', { error: err.message });
          reject(err);
        } else {
          logger.info('Database connection closed');
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase
};
