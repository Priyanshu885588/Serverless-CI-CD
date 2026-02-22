const HospitalModel = require('../models/hospital.model');
const DoctorModel = require('../models/doctor.model');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const logger = require('../config/logger');

/**
 * Hospital Controller - Business logic for hospital operations
 */
class HospitalController {
  /**
   * Get all hospitals
   */
  static async getAllHospitals(req, res, next) {
    try {
      logger.info('Fetching all hospitals', { requestId: req.requestId });
      
      const hospitals = await HospitalModel.getAll();
      
      return sendSuccess(res, hospitals, 'Hospitals retrieved successfully');
    } catch (error) {
      logger.error('Error fetching hospitals', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get hospital by ID
   */
  static async getHospitalById(req, res, next) {
    try {
      const { id } = req.params;
      logger.info('Fetching hospital by ID', { requestId: req.requestId, hospitalId: id });
      
      const hospital = await HospitalModel.getById(id);
      
      if (!hospital) {
        return sendError(res, 'Hospital not found', 404);
      }
      
      return sendSuccess(res, hospital, 'Hospital retrieved successfully');
    } catch (error) {
      logger.error('Error fetching hospital', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }

  /**
   * Get doctors in a hospital
   */
  static async getDoctorsByHospital(req, res, next) {
    try {
      const { id } = req.params;
      logger.info('Fetching doctors for hospital', { requestId: req.requestId, hospitalId: id });
      
      // Verify hospital exists
      const hospital = await HospitalModel.getById(id);
      if (!hospital) {
        return sendError(res, 'Hospital not found', 404);
      }
      
      const doctors = await DoctorModel.getByHospitalId(id);
      
      return sendSuccess(res, {
        hospital,
        doctors
      }, 'Doctors retrieved successfully');
    } catch (error) {
      logger.error('Error fetching doctors', { requestId: req.requestId, error: error.message });
      next(error);
    }
  }
}

module.exports = HospitalController;
