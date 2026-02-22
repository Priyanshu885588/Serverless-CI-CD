const { getDatabase } = require('../config/database');
const { dbAll, dbGet, dbRun } = require('../utils/dbHelpers');

/**
 * Doctor Model - Database operations for doctors
 */
class DoctorModel {
  /**
   * Get all doctors
   */
  static async getAll() {
    const db = getDatabase();
    return await dbAll(db, `
      SELECT d.*, h.name as hospital_name, h.city as hospital_city
      FROM doctors d
      JOIN hospitals h ON d.hospital_id = h.id
      ORDER BY d.name
    `);
  }

  /**
   * Get doctor by ID
   */
  static async getById(id) {
    const db = getDatabase();
    return await dbGet(db, `
      SELECT d.*, h.name as hospital_name, h.address as hospital_address, h.city as hospital_city
      FROM doctors d
      JOIN hospitals h ON d.hospital_id = h.id
      WHERE d.id = ?
    `, [id]);
  }

  /**
   * Get doctors by hospital ID
   */
  static async getByHospitalId(hospitalId) {
    const db = getDatabase();
    return await dbAll(db, `
      SELECT * FROM doctors
      WHERE hospital_id = ?
      ORDER BY name
    `, [hospitalId]);
  }

  /**
   * Get available time slots for a doctor on a specific date
   */
  static async getAvailableSlots(doctorId, date) {
    const db = getDatabase();
    
    // Get booked appointments for this doctor on this date
    const bookedAppointments = await dbAll(db, `
      SELECT appointment_time FROM appointments
      WHERE doctor_id = ? AND appointment_date = ? AND status != 'cancelled'
    `, [doctorId, date]);
    
    const bookedSlots = bookedAppointments.map(a => a.appointment_time);
    
    // Define all possible time slots (9 AM to 5 PM)
    const allSlots = [
      '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
      '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
      '16:00', '16:30', '17:00'
    ];
    
    // Filter out booked slots
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));
    
    return availableSlots;
  }

  /**
   * Create new doctor
   */
  static async create(doctorData) {
    const db = getDatabase();
    const result = await dbRun(db, `
      INSERT INTO doctors (hospital_id, name, degree, specialization, phone)
      VALUES (?, ?, ?, ?, ?)
    `, [
      doctorData.hospital_id,
      doctorData.name,
      doctorData.degree,
      doctorData.specialization,
      doctorData.phone
    ]);
    
    return this.getById(result.lastID);
  }
}

module.exports = DoctorModel;
