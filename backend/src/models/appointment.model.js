const { getDatabase } = require('../config/database');
const { dbAll, dbGet, dbRun } = require('../utils/dbHelpers');

/**
 * Appointment Model - Database operations for appointments
 */
class AppointmentModel {
  /**
   * Create new appointment
   */
  static async create(appointmentData) {
    const db = getDatabase();
    const result = await dbRun(db, `
      INSERT INTO appointments (patient_id, doctor_id, hospital_id, appointment_date, appointment_time, status, parent_appointment_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      appointmentData.patient_id,
      appointmentData.doctor_id,
      appointmentData.hospital_id,
      appointmentData.appointment_date,
      appointmentData.appointment_time,
      appointmentData.status || 'scheduled',
      appointmentData.parent_appointment_id || null
    ]);
    
    return this.getById(result.lastID);
  }

  /**
   * Get appointment by ID with full details
   */
  static async getById(id) {
    const db = getDatabase();
    return await dbGet(db, `
      SELECT 
        a.*,
        p.name as patient_name, p.phone as patient_phone, p.email as patient_email, p.age as patient_age, p.gender as patient_gender,
        d.name as doctor_name, d.degree as doctor_degree, d.specialization as doctor_specialization, d.phone as doctor_phone,
        h.name as hospital_name, h.address as hospital_address, h.city as hospital_city, h.phone as hospital_phone
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN hospitals h ON a.hospital_id = h.id
      WHERE a.id = ?
    `, [id]);
  }

  /**
   * Get all appointments for a patient
   */
  static async getByPatientId(patientId) {
    const db = getDatabase();
    return await dbAll(db, `
      SELECT 
        a.*,
        d.name as doctor_name, d.specialization as doctor_specialization,
        h.name as hospital_name
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN hospitals h ON a.hospital_id = h.id
      WHERE a.patient_id = ?
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `, [patientId]);
  }

  /**
   * Get appointment history with follow-up relationships
   */
  static async getHistoryWithFollowUps(patientId) {
    const db = getDatabase();
    
    // Get all appointments
    const appointments = await this.getByPatientId(patientId);
    
    // Build parent-child relationships
    const appointmentMap = new Map();
    const rootAppointments = [];
    
    appointments.forEach(apt => {
      appointmentMap.set(apt.id, { ...apt, followUps: [] });
    });
    
    appointments.forEach(apt => {
      if (apt.parent_appointment_id) {
        const parent = appointmentMap.get(apt.parent_appointment_id);
        if (parent) {
          parent.followUps.push(appointmentMap.get(apt.id));
        }
      } else {
        rootAppointments.push(appointmentMap.get(apt.id));
      }
    });
    
    return rootAppointments;
  }

  /**
   * Update appointment status
   */
  static async updateStatus(id, status) {
    const db = getDatabase();
    await dbRun(db, `
      UPDATE appointments
      SET status = ?
      WHERE id = ?
    `, [status, id]);
    
    return this.getById(id);
  }

  /**
   * Add summary and prescription to appointment
   */
  static async updateSummary(id, summary, prescription) {
    const db = getDatabase();
    await dbRun(db, `
      UPDATE appointments
      SET summary = ?, prescription = ?, status = 'completed'
      WHERE id = ?
    `, [summary, prescription, id]);
    
    return this.getById(id);
  }

  /**
   * Check if time slot is available
   */
  static async isSlotAvailable(doctorId, date, time) {
    const db = getDatabase();
    const result = await dbGet(db, `
      SELECT COUNT(*) as count
      FROM appointments
      WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status != 'cancelled'
    `, [doctorId, date, time]);
    
    return result.count === 0;
  }

  /**
   * Get follow-up appointments for a parent appointment
   */
  static async getFollowUps(parentAppointmentId) {
    const db = getDatabase();
    return await dbAll(db, `
      SELECT 
        a.*,
        d.name as doctor_name, d.specialization as doctor_specialization,
        h.name as hospital_name
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN hospitals h ON a.hospital_id = h.id
      WHERE a.parent_appointment_id = ?
      ORDER BY a.appointment_date, a.appointment_time
    `, [parentAppointmentId]);
  }
}

module.exports = AppointmentModel;
