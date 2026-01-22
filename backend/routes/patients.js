const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  searchPatients
} = require('../controllers/patientController');
const { authenticateToken } = require('../middleware/auth');
const {
  createPatientValidation,
  updatePatientValidation,
  uuidParamValidation,
  searchValidation
} = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// All routes require authentication
router.use(authenticateToken);

/**
 * @route   GET /api/patients
 * @desc    Get all patients with pagination and search
 * @access  Private
 */
router.get('/', searchValidation, asyncHandler(getPatients));

/**
 * @route   GET /api/patients/search
 * @desc    Search patients
 * @access  Private
 */
router.get('/search', searchValidation, asyncHandler(searchPatients));

/**
 * @route   GET /api/patients/:id
 * @desc    Get patient by ID with assessments
 * @access  Private
 */
router.get('/:id', uuidParamValidation, asyncHandler(getPatientById));

/**
 * @route   POST /api/patients
 * @desc    Create new patient
 * @access  Private
 */
router.post('/', createPatientValidation, asyncHandler(createPatient));

/**
 * @route   PUT /api/patients/:id
 * @desc    Update patient
 * @access  Private
 */
router.put('/:id', updatePatientValidation, asyncHandler(updatePatient));

/**
 * @route   DELETE /api/patients/:id
 * @desc    Delete patient
 * @access  Private
 */
router.delete('/:id', uuidParamValidation, asyncHandler(deletePatient));

module.exports = router;
