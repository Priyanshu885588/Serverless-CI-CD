const PatientModel = require('../models/patient.model');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../config/logger');

/**
 * Patient Controller - Business logic for patient operations
 */
class PatientController {
  /**
   * Get all patients
   */
  static async getAllPatients(req, res, next) {
    try {
      logger.info('Fetching all patients', { requestId: req.requestId });
      
      const patients = await PatientModel.getAll();
      
      return sendSuccess(res, patients, 'Patients retrieved successfully');
    } catch (error) {
      logger.error('Error fetching patients', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get patient by ID
   */
  static async getPatientById(req, res, next) {
    try {
      const { id } = req.params;
      logger.info('Fetching patient by ID', { requestId: req.requestId, patientId: id });
      
      const patient = await PatientModel.getById(id);
      
      if (!patient) {
        return sendError(res, 'Patient not found', 404);
      }
      
      return sendSuccess(res, patient, 'Patient retrieved successfully');
    } catch (error) {
      logger.error('Error fetching patient', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Create new patient
   */
  static async createPatient(req, res, next) {
    try {
      const { name, phone, email, age, gender } = req.body;
      
      logger.info('Creating new patient', { requestId: req.requestId, patientData: { name, phone } });
      
      // Validation
      if (!name || !phone) {
        return sendError(res, 'Name and phone are required', 400);
      }
      
      // Check if patient with same phone already exists
      const existingPatient = await PatientModel.getByPhone(phone);
      if (existingPatient) {
        return sendError(res, 'Patient with this phone number already exists', 409);
      }
      
      const patient = await PatientModel.create({ name, phone, email, age, gender });
      
      logger.info('Patient created successfully', { requestId: req.requestId, patientId: patient.id });
      
      return sendSuccess(res, patient, 'Patient created successfully', 201);
    } catch (error) {
      logger.error('Error creating patient', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }
}

module.exports = PatientController;
