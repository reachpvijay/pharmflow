const express = require('express');
const router = express.Router();
const { getStats, getRecentPatients, getFollowUpPatients } = require('../controllers/dashboardController');
const { authenticateToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

router.use(authenticateToken);

router.get('/stats', asyncHandler(getStats));
router.get('/recent-patients', asyncHandler(getRecentPatients));
router.get('/followups-required', asyncHandler(getFollowUpPatients));

module.exports = router;
