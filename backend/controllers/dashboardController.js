const { query } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Get dashboard statistics
 */
const getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Total patients
    const patientsResult = await query('SELECT COUNT(*) as count FROM patients');
    const totalPatients = parseInt(patientsResult.rows[0].count);
    
    // Assessments this week
    const weekAssessmentsResult = await query(
      `SELECT COUNT(*) as count FROM assessments 
       WHERE created_at >= date_trunc('week', CURRENT_DATE)`
    );
    const assessmentsThisWeek = parseInt(weekAssessmentsResult.rows[0].count);
    
    // Assessments this month
    const monthAssessmentsResult = await query(
      `SELECT COUNT(*) as count FROM assessments 
       WHERE created_at >= date_trunc('month', CURRENT_DATE)`
    );
    const assessmentsThisMonth = parseInt(monthAssessmentsResult.rows[0].count);
    
    // Pending follow-ups
    const followUpsResult = await query(
      `SELECT COUNT(*) as count FROM assessments 
       WHERE follow_up_required = true 
         AND (follow_up_date IS NULL OR follow_up_date >= CURRENT_DATE)`
    );
    const pendingFollowUps = parseInt(followUpsResult.rows[0].count);
    
    // Total assessments
    const totalAssessmentsResult = await query('SELECT COUNT(*) as count FROM assessments');
    const totalAssessments = parseInt(totalAssessmentsResult.rows[0].count);
    
    // Assessment types breakdown
    const typesResult = await query(
      `SELECT assessment_type, COUNT(*) as count 
       FROM assessments 
       GROUP BY assessment_type 
       ORDER BY count DESC`
    );
    
    res.json({
      stats: {
        totalPatients,
        assessmentsThisWeek,
        assessmentsThisMonth,
        pendingFollowUps,
        totalAssessments,
        assessmentTypes: typesResult.rows
      }
    });
  } catch (error) {
    logger.error('Get stats error', { error: error.message });
    next(error);
  }
};

/**
 * Get recent patients
 */
const getRecentPatients = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const result = await query(
      `SELECT p.*, 
              COUNT(a.id) as assessment_count,
              MAX(a.created_at) as last_assessment_date
       FROM patients p
       LEFT JOIN assessments a ON p.id = a.patient_id
       GROUP BY p.id
       ORDER BY p.last_visit DESC NULLS LAST
       LIMIT $1`,
      [limit]
    );
    
    res.json({ patients: result.rows });
  } catch (error) {
    logger.error('Get recent patients error', { error: error.message });
    next(error);
  }
};

/**
 * Get patients requiring follow-up
 */
const getFollowUpPatients = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT DISTINCT ON (p.id) 
              p.id, p.first_name, p.last_name, p.phone, p.email,
              a.id as assessment_id, a.assessment_type, a.follow_up_date, a.follow_up_notes
       FROM patients p
       JOIN assessments a ON p.id = a.patient_id
       WHERE a.follow_up_required = true
         AND (a.follow_up_date IS NULL OR a.follow_up_date >= CURRENT_DATE)
       ORDER BY p.id, a.follow_up_date ASC NULLS FIRST`
    );
    
    res.json({ patients: result.rows });
  } catch (error) {
    logger.error('Get follow-up patients error', { error: error.message });
    next(error);
  }
};

module.exports = {
  getStats,
  getRecentPatients,
  getFollowUpPatients,
};
