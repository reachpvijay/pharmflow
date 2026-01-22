const express = require('express');
const router = express.Router();
const {
  getAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  getFollowUps
} = require('../controllers/assessmentController');
const { authenticateToken } = require('../middleware/auth');
const { createAssessmentValidation, uuidParamValidation } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

router.use(authenticateToken);

router.get('/', asyncHandler(getAssessments));
router.get('/followups', asyncHandler(getFollowUps));
router.get('/:id', uuidParamValidation, asyncHandler(getAssessmentById));
router.post('/', createAssessmentValidation, asyncHandler(createAssessment));
router.put('/:id', uuidParamValidation, asyncHandler(updateAssessment));
router.delete('/:id', uuidParamValidation, asyncHandler(deleteAssessment));

module.exports = router;
