const express = require('express');
const router = express.Router();
const HospitalController = require('../controllers/hospital.controller');

/**
 * Hospital Routes
 */

// GET /api/hospitals - Get all hospitals
router.get('/', HospitalController.getAllHospitals);

// GET /api/hospitals/:id - Get hospital by ID
router.get('/:id', HospitalController.getHospitalById);

// GET /api/hospitals/:id/doctors - Get doctors in a hospital
router.get('/:id/doctors', HospitalController.getDoctorsByHospital);

module.exports = router;
