const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware to check validation results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value
      }))
    });
  }
  
  next();
};

/**
 * Validation rules for user registration
 */
const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 100 })
    .withMessage('First name too long'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 100 })
    .withMessage('Last name too long'),
  body('role')
    .optional()
    .isIn(['pharmacist', 'admin', 'student'])
    .withMessage('Invalid role'),
  body('pharmacyName')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Pharmacy name too long'),
  body('licenseNumber')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('License number too long'),
  validate
];

/**
 * Validation rules for login
 */
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  validate
];

/**
 * Validation rules for patient creation
 */
const createPatientValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 100 })
    .withMessage('First name too long'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 100 })
    .withMessage('Last name too long'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Valid date of birth is required')
    .toDate(),
  body('healthCardNumber')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Health card number too long'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage('Invalid phone number format')
    .isLength({ max: 20 })
    .withMessage('Phone number too long'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email format'),
  body('allergies')
    .optional()
    .isArray()
    .withMessage('Allergies must be an array'),
  body('chronicConditions')
    .optional()
    .isArray()
    .withMessage('Chronic conditions must be an array'),
  body('currentMedications')
    .optional()
    .isArray()
    .withMessage('Current medications must be an array'),
  body('notes')
    .optional()
    .trim(),
  validate
];

/**
 * Validation rules for patient update
 */
const updatePatientValidation = [
  param('id')
    .isUUID()
    .withMessage('Invalid patient ID'),
  ...createPatientValidation.slice(0, -1), // Reuse create validation but exclude validate
  validate
];

/**
 * Validation rules for assessment creation
 */
const createAssessmentValidation = [
  body('patientId')
    .isUUID()
    .withMessage('Valid patient ID is required'),
  body('assessmentType')
    .trim()
    .notEmpty()
    .withMessage('Assessment type is required')
    .isLength({ max: 100 })
    .withMessage('Assessment type too long'),
  body('chiefComplaint')
    .optional()
    .trim(),
  body('responses')
    .isObject()
    .withMessage('Responses must be an object'),
  body('redFlags')
    .optional()
    .isArray()
    .withMessage('Red flags must be an array'),
  body('recommendations')
    .optional()
    .isArray()
    .withMessage('Recommendations must be an array'),
  body('followUpRequired')
    .optional()
    .isBoolean()
    .withMessage('Follow up required must be boolean'),
  body('followUpDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid follow up date')
    .toDate(),
  body('followUpNotes')
    .optional()
    .trim(),
  body('assessmentNotes')
    .optional()
    .trim(),
  validate
];

/**
 * Validation rules for UUID parameters
 */
const uuidParamValidation = [
  param('id')
    .isUUID()
    .withMessage('Invalid ID format'),
  validate
];

/**
 * Validation rules for search query
 */
const searchValidation = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Search query must be 1-255 characters'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  query('sort')
    .optional()
    .trim()
    .isIn(['name', 'date', 'lastVisit', 'created'])
    .withMessage('Invalid sort field'),
  query('order')
    .optional()
    .trim()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc'),
  validate
];

module.exports = {
  validate,
  registerValidation,
  loginValidation,
  createPatientValidation,
  updatePatientValidation,
  createAssessmentValidation,
  uuidParamValidation,
  searchValidation,
};
