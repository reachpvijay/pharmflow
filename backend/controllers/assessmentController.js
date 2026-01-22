const { query } = require('../config/database');
const { logAudit } = require('../utils/helpers');
const logger = require('../utils/logger');

/**
 * Get all assessments
 */
const getAssessments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, patientId, type } = req.query;
    const offset = (page - 1) * limit;
    
    let queryText = `
      SELECT a.*, 
             p.first_name || ' ' || p.last_name as patient_name,
             u.first_name || ' ' || u.last_name as pharmacist_name
      FROM assessments a
      JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users u ON a.pharmacist_id = u.id
    `;
    
    const queryParams = [];
    const conditions = [];
    
    if (patientId) {
      conditions.push(`a.patient_id = $${queryParams.length + 1}`);
      queryParams.push(patientId);
    }
    
    if (type) {
      conditions.push(`a.assessment_type = $${queryParams.length + 1}`);
      queryParams.push(type);
    }
    
    if (conditions.length > 0) {
      queryText += ' WHERE ' + conditions.join(' AND ');
    }
    
    queryText += ` ORDER BY a.created_at DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
    queryParams.push(limit, offset);
    
    const result = await query(queryText, queryParams);
    
    res.json({ assessments: result.rows });
  } catch (error) {
    logger.error('Get assessments error', { error: error.message });
    next(error);
  }
};

/**
 * Get assessment by ID
 */
const getAssessmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      `SELECT a.*, 
              p.first_name || ' ' || p.last_name as patient_name,
              u.first_name || ' ' || u.last_name as pharmacist_name
       FROM assessments a
       JOIN patients p ON a.patient_id = p.id
       LEFT JOIN users u ON a.pharmacist_id = u.id
       WHERE a.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    res.json({ assessment: result.rows[0] });
  } catch (error) {
    logger.error('Get assessment error', { error: error.message });
    next(error);
  }
};

/**
 * Create new assessment
 */
const createAssessment = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      patientId,
      assessmentType,
      chiefComplaint,
      responses,
      redFlags,
      recommendations,
      followUpRequired,
      followUpDate,
      followUpNotes,
      assessmentNotes
    } = req.body;
    
    // Update patient's last visit
    await query('UPDATE patients SET last_visit = CURRENT_TIMESTAMP WHERE id = $1', [patientId]);
    
    const result = await query(
      `INSERT INTO assessments (
        patient_id, pharmacist_id, assessment_type, chief_complaint,
        responses, red_flags, recommendations, follow_up_required,
        follow_up_date, follow_up_notes, assessment_notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        patientId,
        userId,
        assessmentType,
        chiefComplaint,
        JSON.stringify(responses),
        redFlags || [],
        recommendations || [],
        followUpRequired || false,
        followUpDate,
        followUpNotes,
        assessmentNotes
      ]
    );
    
    const assessment = result.rows[0];
    
    await logAudit(userId, 'ASSESSMENT_CREATED', 'ASSESSMENT', assessment.id, { patientId, assessmentType }, req);
    
    logger.info('Assessment created', { assessmentId: assessment.id, patientId, userId });
    
    res.status(201).json({
      message: 'Assessment created successfully',
      assessment
    });
  } catch (error) {
    logger.error('Create assessment error', { error: error.message });
    next(error);
  }
};

/**
 * Update assessment
 */
const updateAssessment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updates = req.body;
    
    const result = await query(
      `UPDATE assessments SET
        chief_complaint = COALESCE($1, chief_complaint),
        responses = COALESCE($2, responses),
        red_flags = COALESCE($3, red_flags),
        recommendations = COALESCE($4, recommendations),
        follow_up_required = COALESCE($5, follow_up_required),
        follow_up_date = COALESCE($6, follow_up_date),
        follow_up_notes = COALESCE($7, follow_up_notes),
        assessment_notes = COALESCE($8, assessment_notes)
      WHERE id = $9
      RETURNING *`,
      [
        updates.chiefComplaint,
        updates.responses ? JSON.stringify(updates.responses) : null,
        updates.redFlags,
        updates.recommendations,
        updates.followUpRequired,
        updates.followUpDate,
        updates.followUpNotes,
        updates.assessmentNotes,
        id
      ]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    await logAudit(userId, 'ASSESSMENT_UPDATED', 'ASSESSMENT', id, updates, req);
    
    res.json({
      message: 'Assessment updated successfully',
      assessment: result.rows[0]
    });
  } catch (error) {
    logger.error('Update assessment error', { error: error.message });
    next(error);
  }
};

/**
 * Delete assessment
 */
const deleteAssessment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const result = await query('DELETE FROM assessments WHERE id = $1 RETURNING patient_id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    await logAudit(userId, 'ASSESSMENT_DELETED', 'ASSESSMENT', id, {}, req);
    
    res.json({ message: 'Assessment deleted successfully' });
  } catch (error) {
    logger.error('Delete assessment error', { error: error.message });
    next(error);
  }
};

/**
 * Get assessments requiring follow-up
 */
const getFollowUps = async (req, res, next) => {
  try {
    const result = await query(
      `SELECT a.*, 
              p.first_name || ' ' || p.last_name as patient_name,
              p.phone, p.email
       FROM assessments a
       JOIN patients p ON a.patient_id = p.id
       WHERE a.follow_up_required = true
         AND (a.follow_up_date IS NULL OR a.follow_up_date >= CURRENT_DATE)
       ORDER BY a.follow_up_date ASC NULLS FIRST, a.created_at DESC`
    );
    
    res.json({ followUps: result.rows });
  } catch (error) {
    logger.error('Get follow-ups error', { error: error.message });
    next(error);
  }
};

module.exports = {
  getAssessments,
  getAssessmentById,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  getFollowUps,
};
