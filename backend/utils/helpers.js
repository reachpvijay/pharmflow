const { query } = require('../config/database');
const logger = require('./logger');

/**
 * Log audit trail
 */
const logAudit = async (userId, action, entityType, entityId, details = {}, req = null) => {
  try {
    const ipAddress = req ? (req.ip || req.connection.remoteAddress) : null;
    const userAgent = req ? req.get('user-agent') : null;
    
    await query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, action, entityType, entityId, JSON.stringify(details), ipAddress, userAgent]
    );
    
    logger.info('Audit log created', { userId, action, entityType, entityId });
  } catch (error) {
    logger.error('Failed to create audit log', { error: error.message, userId, action });
  }
};

/**
 * Format pagination response
 */
const paginationResponse = (data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(total),
      totalPages,
      hasMore: page < totalPages,
      hasPrevious: page > 1,
    }
  };
};

/**
 * Calculate age from date of birth
 */
const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * Sanitize user object (remove sensitive data)
 */
const sanitizeUser = (user) => {
  const { password_hash, ...sanitized } = user;
  return sanitized;
};

/**
 * Format date to ISO string
 */
const formatDate = (date) => {
  if (!date) return null;
  return new Date(date).toISOString();
};

/**
 * Parse search query for full-text search
 */
const parseSearchQuery = (query) => {
  return query
    .trim()
    .split(/\s+/)
    .map(term => `${term}:*`)
    .join(' & ');
};

/**
 * Generate random token
 */
const generateToken = (length = 32) => {
  return require('crypto').randomBytes(length).toString('hex');
};

/**
 * Validate UUID format
 */
const isValidUUID = (uuid) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

/**
 * Clean empty values from object
 */
const cleanObject = (obj) => {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      acc[key] = value;
    }
    return acc;
  }, {});
};

module.exports = {
  logAudit,
  paginationResponse,
  calculateAge,
  sanitizeUser,
  formatDate,
  parseSearchQuery,
  generateToken,
  isValidUUID,
  cleanObject,
};
