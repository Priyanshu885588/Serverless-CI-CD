const express = require('express');
const router = express.Router();
const DoctorController = require('../controllers/doctor.controller');

/**
 * Doctor Routes
 */

// GET /api/doctors - Get all doctors
router.get('/', DoctorController.getAllDoctors);

// GET /api/doctors/:id - Get doctor by ID
router.get('/:id', DoctorController.getDoctorById);

// GET /api/doctors/:id/available-slots - Get available time slots
router.get('/:id/available-slots', DoctorController.getAvailableSlots);

module.exports = router;
