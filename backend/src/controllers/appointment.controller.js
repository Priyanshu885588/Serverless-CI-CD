const AppointmentModel = require('../models/appointment.model');
const DoctorModel = require('../models/doctor.model');
const PatientModel = require('../models/patient.model');
const HospitalModel = require('../models/hospital.model');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../config/logger');

/**
 * Appointment Controller - Business logic for appointment operations
 */
class AppointmentController {
  /**
   * Book new appointment
   */
  static async bookAppointment(req, res, next) {
    try {
      const { patient_id, doctor_id, appointment_date, appointment_time } = req.body;
      
      logger.info('Booking appointment', { 
        requestId: req.requestId, 
        patientId: patient_id, 
        doctorId: doctor_id, 
        date: appointment_date, 
        time: appointment_time 
      });
      
      // Validation
      if (!patient_id || !doctor_id || !appointment_date || !appointment_time) {
        return sendError(res, 'Patient ID, Doctor ID, date, and time are required', 400);
      }
      
      // Verify patient exists
      const patient = await PatientModel.getById(patient_id);
      if (!patient) {
        return sendError(res, 'Patient not found', 404);
      }
      
      // Verify doctor exists and get hospital_id
      const doctor = await DoctorModel.getById(doctor_id);
      if (!doctor) {
        return sendError(res, 'Doctor not found', 404);
      }
      
      // Check if slot is available
      const isAvailable = await AppointmentModel.isSlotAvailable(doctor_id, appointment_date, appointment_time);
      if (!isAvailable) {
        return sendError(res, 'This time slot is already booked', 409);
      }
      
      // Create appointment
      const appointment = await AppointmentModel.create({
        patient_id,
        doctor_id,
        hospital_id: doctor.hospital_id,
        appointment_date,
        appointment_time,
        status: 'scheduled'
      });
      
      // Get full appointment details
      const fullAppointment = await AppointmentModel.getById(appointment.id);
      
      logger.info('Appointment booked successfully', { 
        requestId: req.requestId, 
        appointmentId: appointment.id 
      });
      
      return sendSuccess(res, fullAppointment, 'Appointment booked successfully', 201);
    } catch (error) {
      logger.error('Error booking appointment', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get appointment by ID
   */
  static async getAppointmentById(req, res, next) {
    try {
      const { id } = req.params;
      logger.info('Fetching appointment by ID', { requestId: req.requestId, appointmentId: id });
      
      const appointment = await AppointmentModel.getById(id);
      
      if (!appointment) {
        return sendError(res, 'Appointment not found', 404);
      }
      
      // Get follow-ups if any
      const followUps = await AppointmentModel.getFollowUps(id);
      
      return sendSuccess(res, {
        ...appointment,
        followUps
      }, 'Appointment retrieved successfully');
    } catch (error) {
      logger.error('Error fetching appointment', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Book follow-up appointment
   */
  static async bookFollowUpAppointment(req, res, next) {
    try {
      const { id } = req.params;
      const { appointment_date, appointment_time } = req.body;
      
      logger.info('Booking follow-up appointment', { 
        requestId: req.requestId, 
        parentAppointmentId: id, 
        date: appointment_date, 
        time: appointment_time 
      });
      
      // Validation
      if (!appointment_date || !appointment_time) {
        return sendError(res, 'Appointment date and time are required', 400);
      }
      
      // Get parent appointment
      const parentAppointment = await AppointmentModel.getById(id);
      if (!parentAppointment) {
        return sendError(res, 'Parent appointment not found', 404);
      }
      
      // Check if slot is available for the same doctor
      const isAvailable = await AppointmentModel.isSlotAvailable(
        parentAppointment.doctor_id, 
        appointment_date, 
        appointment_time
      );
      if (!isAvailable) {
        return sendError(res, 'This time slot is already booked', 409);
      }
      
      // Create follow-up appointment
      const followUp = await AppointmentModel.create({
        patient_id: parentAppointment.patient_id,
        doctor_id: parentAppointment.doctor_id,
        hospital_id: parentAppointment.hospital_id,
        appointment_date,
        appointment_time,
        status: 'scheduled',
        parent_appointment_id: id
      });
      
      // Get full appointment details
      const fullFollowUp = await AppointmentModel.getById(followUp.id);
      
      logger.info('Follow-up appointment booked successfully', { 
        requestId: req.requestId, 
        appointmentId: followUp.id,
        parentAppointmentId: id
      });
      
      return sendSuccess(res, fullFollowUp, 'Follow-up appointment booked successfully', 201);
    } catch (error) {
      logger.error('Error booking follow-up appointment', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get patient's appointment history
   */
  static async getPatientHistory(req, res, next) {
    try {
      const { patientId } = req.params;
      logger.info('Fetching patient appointment history', { requestId: req.requestId, patientId });
      
      // Verify patient exists
      const patient = await PatientModel.getById(patientId);
      if (!patient) {
        return sendError(res, 'Patient not found', 404);
      }
      
      // Get appointment history with follow-up relationships
      const appointments = await AppointmentModel.getHistoryWithFollowUps(patientId);
      
      return sendSuccess(res, {
        patient,
        appointments
      }, 'Appointment history retrieved successfully');
    } catch (error) {
      logger.error('Error fetching patient history', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Update appointment summary and prescription
   */
  static async updateAppointmentSummary(req, res, next) {
    try {
      const { id } = req.params;
      const { summary, prescription } = req.body;
      
      logger.info('Updating appointment summary', { 
        requestId: req.requestId, 
        appointmentId: id 
      });
      
      // Validation
      if (!summary && !prescription) {
        return sendError(res, 'Summary or prescription is required', 400);
      }
      
      // Verify appointment exists
      const existingAppointment = await AppointmentModel.getById(id);
      if (!existingAppointment) {
        return sendError(res, 'Appointment not found', 404);
      }
      
      // Update appointment
      const appointment = await AppointmentModel.updateSummary(id, summary, prescription);
      
      logger.info('Appointment summary updated successfully', { 
        requestId: req.requestId, 
        appointmentId: id 
      });
      
      return sendSuccess(res, appointment, 'Appointment summary updated successfully');
    } catch (error) {
      logger.error('Error updating appointment summary', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Update appointment status
   */
  static async updateAppointmentStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      logger.info('Updating appointment status', { 
        requestId: req.requestId, 
        appointmentId: id, 
        status 
      });
      
      // Validation
      const validStatuses = ['scheduled', 'completed', 'cancelled'];
      if (!status || !validStatuses.includes(status)) {
        return sendError(res, 'Invalid status. Must be: scheduled, completed, or cancelled', 400);
      }
      
      // Verify appointment exists
      const existingAppointment = await AppointmentModel.getById(id);
      if (!existingAppointment) {
        return sendError(res, 'Appointment not found', 404);
      }
      
      // Update status
      const appointment = await AppointmentModel.updateStatus(id, status);
      
      logger.info('Appointment status updated successfully', { 
        requestId: req.requestId, 
        appointmentId: id, 
        newStatus: status 
      });
      
      return sendSuccess(res, appointment, 'Appointment status updated successfully');
    } catch (error) {
      logger.error('Error updating appointment status', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }
}

module.exports = AppointmentController;
