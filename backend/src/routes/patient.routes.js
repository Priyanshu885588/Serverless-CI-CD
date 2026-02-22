const express = require('express');
const router = express.Router();
const PatientController = require('../controllers/patient.controller');

/**
 * Patient Routes
 */

// GET /api/patients - Get all patients
router.get('/', PatientController.getAllPatients);

// GET /api/patients/:id - Get patient by ID
router.get('/:id', PatientController.getPatientById);

// POST /api/patients - Create new patient
router.post('/', PatientController.createPatient);

module.exports = router;
