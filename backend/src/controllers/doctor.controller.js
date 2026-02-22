const DoctorModel = require('../models/doctor.model');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../config/logger');

/**
 * Doctor Controller - Business logic for doctor operations
 */
class DoctorController {
  /**
   * Get all doctors
   */
  static async getAllDoctors(req, res, next) {
    try {
      logger.info('Fetching all doctors', { requestId: req.requestId });
      
      const doctors = await DoctorModel.getAll();
      
      return sendSuccess(res, doctors, 'Doctors retrieved successfully');
    } catch (error) {
      logger.error('Error fetching doctors', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get doctor by ID
   */
  static async getDoctorById(req, res, next) {
    try {
      const { id } = req.params;
      logger.info('Fetching doctor by ID', { requestId: req.requestId, doctorId: id });
      
      const doctor = await DoctorModel.getById(id);
      
      if (!doctor) {
        return sendError(res, 'Doctor not found', 404);
      }
      
      return sendSuccess(res, doctor, 'Doctor retrieved successfully');
    } catch (error) {
      logger.error('Error fetching doctor', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get available time slots for a doctor
   */
  static async getAvailableSlots(req, res, next) {
    try {
      const { id } = req.params;
      const { date } = req.query;
      
      logger.info('Fetching available slots', { requestId: req.requestId, doctorId: id, date });
      
      if (!date) {
        return sendError(res, 'Date parameter is required', 400);
      }
      
      // Verify doctor exists
      const doctor = await DoctorModel.getById(id);
      if (!doctor) {
        return sendError(res, 'Doctor not found', 404);
      }
      
      const availableSlots = await DoctorModel.getAvailableSlots(id, date);
      
      return sendSuccess(res, {
        doctor: {
          id: doctor.id,
          name: doctor.name,
          specialization: doctor.specialization
        },
        date,
        availableSlots
      }, 'Available slots retrieved successfully');
    } catch (error) {
      logger.error('Error fetching available slots', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }
}

module.exports = DoctorController;
