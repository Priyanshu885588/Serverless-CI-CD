const { initializeDatabase, getDatabase, closeDatabase } = require('../config/database');
const logger = require('../config/logger');

/**
 * Seed database with initial data
 */
async function seedDatabase() {
  try {
    logger.info('Starting database seeding...');
    
    // Initialize database
    await initializeDatabase();
    const db = getDatabase();

    // Clear existing data (for re-seeding)
    await runQuery(db, 'DELETE FROM appointments');
    await runQuery(db, 'DELETE FROM patients');
    await runQuery(db, 'DELETE FROM doctors');
    await runQuery(db, 'DELETE FROM hospitals');
    await runQuery(db, 'DELETE FROM sqlite_sequence');

    // Seed Hospitals
    const hospitals = [
      ['City General Hospital', '123 Main Street, Downtown', 'New York', '+1-555-0101'],
      ['Sunrise Medical Center', '456 Oak Avenue, Uptown', 'New York', '+1-555-0102']
    ];

    for (const hospital of hospitals) {
      await runQuery(db, `INSERT INTO hospitals (name, address, city, phone) VALUES (?, ?, ?, ?)`, hospital);
    }
    logger.info(`Seeded ${hospitals.length} hospitals`);

    // Seed Doctors
    const doctors = [
      // City General Hospital (hospital_id: 1)
      [1, 'Dr. Sarah Johnson', 'MD, MBBS', 'Cardiology', '+1-555-1001'],
      [1, 'Dr. Michael Chen', 'MBBS, MD', 'Orthopedics', '+1-555-1002'],
      [1, 'Dr. Emily Rodriguez', 'MBBS, DNB', 'Pediatrics', '+1-555-1003'],
      [1, 'Dr. David Patel', 'MBBS, MS', 'General Surgery', '+1-555-1004'],
      [1, 'Dr. Lisa Thompson', 'MBBS, MD', 'Dermatology', '+1-555-1005'],
      
      // Sunrise Medical Center (hospital_id: 2)
      [2, 'Dr. Robert Kumar', 'MD, DM', 'Neurology', '+1-555-2001'],
      [2, 'Dr. Jennifer Lee', 'MBBS, MD', 'Gynecology', '+1-555-2002'],
      [2, 'Dr. Thomas Anderson', 'MBBS, MS', 'ENT', '+1-555-2003'],
      [2, 'Dr. Maria Garcia', 'MBBS, MD', 'Psychiatry', '+1-555-2004'],
      [2, 'Dr. James Wilson', 'MBBS, DNB', 'Ophthalmology', '+1-555-2005']
    ];

    for (const doctor of doctors) {
      await runQuery(db, `INSERT INTO doctors (hospital_id, name, degree, specialization, phone) VALUES (?, ?, ?, ?, ?)`, doctor);
    }
    logger.info(`Seeded ${doctors.length} doctors`);

    // Seed Patients
    const patients = [
      ['John Smith', '+1-555-3001', 'john.smith@email.com', 35, 'Male'],
      ['Emma Wilson', '+1-555-3002', 'emma.wilson@email.com', 28, 'Female'],
      ['Oliver Brown', '+1-555-3003', 'oliver.brown@email.com', 45, 'Male'],
      ['Sophia Davis', '+1-555-3004', 'sophia.davis@email.com', 32, 'Female'],
      ['William Taylor', '+1-555-3005', 'william.taylor@email.com', 50, 'Male'],
      ['Ava Martinez', '+1-555-3006', 'ava.martinez@email.com', 26, 'Female'],
      ['James Anderson', '+1-555-3007', 'james.anderson@email.com', 38, 'Male'],
      ['Isabella Thomas', '+1-555-3008', 'isabella.thomas@email.com', 42, 'Female'],
      ['Benjamin Jackson', '+1-555-3009', 'benjamin.jackson@email.com', 29, 'Male'],
      ['Mia White', '+1-555-3010', 'mia.white@email.com', 33, 'Female']
    ];

    for (const patient of patients) {
      await runQuery(db, `INSERT INTO patients (name, phone, email, age, gender) VALUES (?, ?, ?, ?, ?)`, patient);
    }
    logger.info(`Seeded ${patients.length} patients`);

    // Seed some sample appointments
    const appointments = [
      [1, 1, 1, '2026-02-25', '10:00', 'completed', 'Patient experiencing chest pain. ECG performed. Normal results.', 'Aspirin 75mg daily, Rest for 3 days'],
      [2, 3, 1, '2026-02-26', '14:00', 'scheduled', null, null],
      [3, 6, 2, '2026-02-27', '11:00', 'scheduled', null, null]
    ];

    for (const appointment of appointments) {
      await runQuery(db, `INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, appointment_time, status, summary, prescription) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, appointment);
    }
    logger.info(`Seeded ${appointments.length} sample appointments`);

    logger.info('Database seeding completed successfully!');
    logger.info('---------------------------------------------------');
    logger.info('Summary:');
    logger.info(`  Hospitals: ${hospitals.length}`);
    logger.info(`  Doctors: ${doctors.length}`);
    logger.info(`  Patients: ${patients.length}`);
    logger.info(`  Sample Appointments: ${appointments.length}`);
    logger.info('---------------------------------------------------');

    await closeDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

// Helper function to promisify db.run
function runQuery(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

// Run seeding if executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
