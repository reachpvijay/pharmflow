const { query, getClient } = require('../config/database');
const { paginationResponse, logAudit, parseSearchQuery, calculateAge } = require('../utils/helpers');
const logger = require('../utils/logger');

/**
 * Get all patients with pagination and search
 */
const getPatients = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      q = '',
      sort = 'lastVisit',
      order = 'desc'
    } = req.query;
    
    const offset = (page - 1) * limit;
    
    // Build query
    let queryText = `
      SELECT p.*, 
             COUNT(a.id) as assessment_count,
             MAX(a.created_at) as last_assessment_date
      FROM patients p
      LEFT JOIN assessments a ON p.id = a.patient_id
    `;
    
    const queryParams = [];
    
    // Add search filter
    if (q) {
      const searchTerm = `%${q}%`;
      queryText += ` WHERE (
        p.first_name ILIKE $1 OR 
        p.last_name ILIKE $1 OR 
        p.email ILIKE $1 OR 
        p.phone ILIKE $1 OR
        p.health_card_number ILIKE $1
      )`;
      queryParams.push(searchTerm);
    }
    
    queryText += ' GROUP BY p.id';
    
    // Add sorting
    const sortMap = {
      name: 'p.last_name',
      date: 'p.created_at',
      lastVisit: 'p.last_visit',
      created: 'p.created_at'
    };
    
    const sortField = sortMap[sort] || 'p.last_visit';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    
    queryText += ` ORDER BY ${sortField} ${sortOrder} NULLS LAST`;
    
    // Add pagination
    queryText += ` LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
    queryParams.push(limit, offset);
    
    // Execute query
    const result = await query(queryText, queryParams);
    
    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM patients p';
    const countParams = [];
    
    if (q) {
      const searchTerm = `%${q}%`;
      countQuery += ` WHERE (
        p.first_name ILIKE $1 OR 
        p.last_name ILIKE $1 OR 
        p.email ILIKE $1 OR 
        p.phone ILIKE $1 OR
        p.health_card_number ILIKE $1
      )`;
      countParams.push(searchTerm);
    }
    
    const countResult = await query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);
    
    // Add age to each patient
    const patients = result.rows.map(patient => ({
      ...patient,
      age: calculateAge(patient.date_of_birth)
    }));
    
    res.json(paginationResponse(patients, page, limit, total));
    
  } catch (error) {
    logger.error('Get patients error', { error: error.message });
    next(error);
  }
};

/**
 * Get patient by ID with all assessments
 */
const getPatientById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Get patient
    const patientResult = await query(
      `SELECT p.*, 
              u.first_name || ' ' || u.last_name as created_by_name
       FROM patients p
       LEFT JOIN users u ON p.created_by = u.id
       WHERE p.id = $1`,
      [id]
    );
    
    if (patientResult.rows.length === 0) {
      return res.status(404).json({
        error: 'Patient not found',
        message: 'Patient with this ID does not exist'
      });
    }
    
    const patient = patientResult.rows[0];
    
    // Get assessments
    const assessmentsResult = await query(
      `SELECT a.*,
              u.first_name || ' ' || u.last_name as pharmacist_name
       FROM assessments a
       LEFT JOIN users u ON a.pharmacist_id = u.id
       WHERE a.patient_id = $1
       ORDER BY a.created_at DESC`,
      [id]
    );
    
    patient.age = calculateAge(patient.date_of_birth);
    patient.assessments = assessmentsResult.rows;
    
    res.json({ patient });
    
  } catch (error) {
    logger.error('Get patient error', { error: error.message, patientId: req.params.id });
    next(error);
  }
};

/**
 * Create new patient
 */
const createPatient = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      firstName,
      lastName,
      dateOfBirth,
      healthCardNumber,
      phone,
      email,
      allergies,
      chronicConditions,
      currentMedications,
      notes
    } = req.body;
    
    const result = await query(
      `INSERT INTO patients (
        first_name, last_name, date_of_birth, health_card_number,
        phone, email, allergies, chronic_conditions, current_medications,
        notes, created_by, last_visit
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CURRENT_TIMESTAMP)
      RETURNING *`,
      [
        firstName,
        lastName,
        dateOfBirth,
        healthCardNumber,
        phone,
        email,
        allergies || [],
        chronicConditions || [],
        currentMedications || [],
        notes,
        userId
      ]
    );
    
    const patient = result.rows[0];
    patient.age = calculateAge(patient.date_of_birth);
    
    await logAudit(userId, 'PATIENT_CREATED', 'PATIENT', patient.id, { firstName, lastName }, req);
    
    logger.info('Patient created', { patientId: patient.id, userId });
    
    res.status(201).json({
      message: 'Patient created successfully',
      patient
    });
    
  } catch (error) {
    logger.error('Create patient error', { error: error.message, userId: req.user.id });
    next(error);
  }
};

/**
 * Update patient
 */
const updatePatient = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const {
      firstName,
      lastName,
      dateOfBirth,
      healthCardNumber,
      phone,
      email,
      allergies,
      chronicConditions,
      currentMedications,
      notes
    } = req.body;
    
    // Check if patient exists
    const existingPatient = await query('SELECT id FROM patients WHERE id = $1', [id]);
    
    if (existingPatient.rows.length === 0) {
      return res.status(404).json({
        error: 'Patient not found'
      });
    }
    
    const result = await query(
      `UPDATE patients SET
        first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        date_of_birth = COALESCE($3, date_of_birth),
        health_card_number = COALESCE($4, health_card_number),
        phone = COALESCE($5, phone),
        email = COALESCE($6, email),
        allergies = COALESCE($7, allergies),
        chronic_conditions = COALESCE($8, chronic_conditions),
        current_medications = COALESCE($9, current_medications),
        notes = COALESCE($10, notes)
      WHERE id = $11
      RETURNING *`,
      [
        firstName,
        lastName,
        dateOfBirth,
        healthCardNumber,
        phone,
        email,
        allergies,
        chronicConditions,
        currentMedications,
        notes,
        id
      ]
    );
    
    const patient = result.rows[0];
    patient.age = calculateAge(patient.date_of_birth);
    
    await logAudit(userId, 'PATIENT_UPDATED', 'PATIENT', id, req.body, req);
    
    logger.info('Patient updated', { patientId: id, userId });
    
    res.json({
      message: 'Patient updated successfully',
      patient
    });
    
  } catch (error) {
    logger.error('Update patient error', { error: error.message, patientId: req.params.id });
    next(error);
  }
};

/**
 * Delete patient
 */
const deletePatient = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Check if patient exists
    const existingPatient = await query('SELECT id, first_name, last_name FROM patients WHERE id = $1', [id]);
    
    if (existingPatient.rows.length === 0) {
      return res.status(404).json({
        error: 'Patient not found'
      });
    }
    
    // Delete patient (CASCADE will delete assessments too)
    await query('DELETE FROM patients WHERE id = $1', [id]);
    
    await logAudit(userId, 'PATIENT_DELETED', 'PATIENT', id, existingPatient.rows[0], req);
    
    logger.info('Patient deleted', { patientId: id, userId });
    
    res.json({
      message: 'Patient deleted successfully'
    });
    
  } catch (error) {
    logger.error('Delete patient error', { error: error.message, patientId: req.params.id });
    next(error);
  }
};

/**
 * Search patients
 */
const searchPatients = async (req, res, next) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length === 0) {
      return res.json({ patients: [] });
    }
    
    const searchTerm = `%${q}%`;
    
    const result = await query(
      `SELECT p.id, p.first_name, p.last_name, p.date_of_birth, 
              p.health_card_number, p.phone, p.email, p.last_visit,
              COUNT(a.id) as assessment_count
       FROM patients p
       LEFT JOIN assessments a ON p.id = a.patient_id
       WHERE p.first_name ILIKE $1 
          OR p.last_name ILIKE $1 
          OR p.email ILIKE $1 
          OR p.phone ILIKE $1
          OR p.health_card_number ILIKE $1
       GROUP BY p.id
       ORDER BY p.last_name, p.first_name
       LIMIT 20`,
      [searchTerm]
    );
    
    const patients = result.rows.map(patient => ({
      ...patient,
      age: calculateAge(patient.date_of_birth)
    }));
    
    res.json({ patients });
    
  } catch (error) {
    logger.error('Search patients error', { error: error.message });
    next(error);
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  searchPatients,
};
