const { getDatabase } = require('../config/database');
const { dbAll, dbGet, dbRun } = require('../utils/dbHelpers');

/**
 * Hospital Model - Database operations for hospitals
 */
class HospitalModel {
  /**
   * Get all hospitals
   */
  static async getAll() {
    const db = getDatabase();
    return await dbAll(db, 'SELECT * FROM hospitals ORDER BY name');
  }

  /**
   * Get hospital by ID
   */
  static async getById(id) {
    const db = getDatabase();
    return await dbGet(db, 'SELECT * FROM hospitals WHERE id = ?', [id]);
  }

  /**
   * Get hospital with doctor count
   */
  static async getWithDoctorCount(id) {
    const db = getDatabase();
    return await dbGet(db, `
      SELECT h.*, COUNT(d.id) as doctor_count
      FROM hospitals h
      LEFT JOIN doctors d ON h.id = d.hospital_id
      WHERE h.id = ?
      GROUP BY h.id
    `, [id]);
  }

  /**
   * Create new hospital
   */
  static async create(hospitalData) {
    const db = getDatabase();
    const result = await dbRun(db, `
      INSERT INTO hospitals (name, address, city, phone)
      VALUES (?, ?, ?, ?)
    `, [
      hospitalData.name,
      hospitalData.address,
      hospitalData.city,
      hospitalData.phone
    ]);
    
    return this.getById(result.lastID);
  }
}

module.exports = HospitalModel;
