const { getDatabase } = require('../config/database');
const { dbAll, dbGet, dbRun } = require('../utils/dbHelpers');

/**
 * Patient Model - Database operations for patients
 */
class PatientModel {
  /**
   * Get all patients
   */
  static async getAll() {
    const db = getDatabase();
    return await dbAll(db, 'SELECT * FROM patients ORDER BY name');
  }

  /**
   * Get patient by ID
   */
  static async getById(id) {
    const db = getDatabase();
    return await dbGet(db, 'SELECT * FROM patients WHERE id = ?', [id]);
  }

  /**
   * Get patient by phone
   */
  static async getByPhone(phone) {
    const db = getDatabase();
    return await dbGet(db, 'SELECT * FROM patients WHERE phone = ?', [phone]);
  }

  /**
   * Create new patient
   */
  static async create(patientData) {
    const db = getDatabase();
    const result = await dbRun(db, `
      INSERT INTO patients (name, phone, email, age, gender)
      VALUES (?, ?, ?, ?, ?)
    `, [
      patientData.name,
      patientData.phone,
      patientData.email || null,
      patientData.age || null,
      patientData.gender || null
    ]);
    
    return this.getById(result.lastID);
  }

  /**
   * Update patient
   */
  static async update(id, patientData) {
    const db = getDatabase();
    await dbRun(db, `
      UPDATE patients
      SET name = ?, phone = ?, email = ?, age = ?, gender = ?
      WHERE id = ?
    `, [
      patientData.name,
      patientData.phone,
      patientData.email || null,
      patientData.age || null,
      patientData.gender || null,
      id
    ]);
    
    return this.getById(id);
  }
}

module.exports = PatientModel;
