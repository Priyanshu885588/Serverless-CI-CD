const express = require('express');
const router = express.Router();
const AppointmentController = require('../controllers/appointment.controller');

/**
 * Appointment Routes
 */

// POST /api/appointments - Book new appointment
router.post('/', AppointmentController.bookAppointment);

// GET /api/appointments/:id - Get appointment by ID
router.get('/:id', AppointmentController.getAppointmentById);

// POST /api/appointments/:id/follow-up - Book follow-up appointment
router.post('/:id/follow-up', AppointmentController.bookFollowUpAppointment);

// GET /api/appointments/patient/:patientId - Get patient's appointment history
router.get('/patient/:patientId', AppointmentController.getPatientHistory);

// PUT /api/appointments/:id/summary - Update appointment summary and prescription
router.put('/:id/summary', AppointmentController.updateAppointmentSummary);

// PUT /api/appointments/:id/status - Update appointment status
router.put('/:id/status', AppointmentController.updateAppointmentStatus);

module.exports = router;
