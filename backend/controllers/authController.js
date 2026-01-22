const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { jwtSecret, jwtExpiresIn, bcryptRounds } = require('../config/auth');
const { sanitizeUser, logAudit } = require('../utils/helpers');
const logger = require('../utils/logger');

/**
 * Register a new user
 */
const register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, role, pharmacyName, licenseNumber } = req.body;
    
    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'A user with this email already exists'
      });
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, bcryptRounds);
    
    // Insert new user
    const result = await query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role, pharmacy_name, license_number)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, email, first_name, last_name, role, pharmacy_name, license_number, created_at`,
      [email, passwordHash, firstName, lastName, role || 'pharmacist', pharmacyName, licenseNumber]
    );
    
    const user = result.rows[0];
    
    // Log audit
    await logAudit(user.id, 'USER_REGISTERED', 'USER', user.id, { email }, req);
    
    logger.info('New user registered', { userId: user.id, email });
    
    res.status(201).json({
      message: 'User registered successfully',
      user: sanitizeUser(user)
    });
    
  } catch (error) {
    logger.error('Registration error', { error: error.message });
    next(error);
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const result = await query(
      `SELECT id, email, password_hash, first_name, last_name, role, pharmacy_name, license_number, is_active
       FROM users WHERE email = $1`,
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }
    
    const user = result.rows[0];
    
    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({
        error: 'Account disabled',
        message: 'Your account has been disabled. Please contact support.'
      });
    }
    
    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!passwordMatch) {
      await logAudit(user.id, 'LOGIN_FAILED', 'USER', user.id, { reason: 'invalid_password' }, req);
      
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }
    
    // Update last login
    await query(
      'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );
    
    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name
      },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );
    
    // Log audit
    await logAudit(user.id, 'LOGIN_SUCCESS', 'USER', user.id, {}, req);
    
    logger.info('User logged in', { userId: user.id, email });
    
    res.json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user)
    });
    
  } catch (error) {
    logger.error('Login error', { error: error.message });
    next(error);
  }
};

/**
 * Get current user info
 */
const getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const result = await query(
      `SELECT id, email, first_name, last_name, role, pharmacy_name, license_number, 
              created_at, last_login, is_active
       FROM users WHERE id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User account not found'
      });
    }
    
    res.json({
      user: result.rows[0]
    });
    
  } catch (error) {
    logger.error('Get user error', { error: error.message });
    next(error);
  }
};

/**
 * Update user profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { firstName, lastName, pharmacyName, licenseNumber } = req.body;
    
    const result = await query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           pharmacy_name = COALESCE($3, pharmacy_name),
           license_number = COALESCE($4, license_number)
       WHERE id = $5
       RETURNING id, email, first_name, last_name, role, pharmacy_name, license_number`,
      [firstName, lastName, pharmacyName, licenseNumber, userId]
    );
    
    await logAudit(userId, 'PROFILE_UPDATED', 'USER', userId, { firstName, lastName }, req);
    
    logger.info('User profile updated', { userId });
    
    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
    
  } catch (error) {
    logger.error('Update profile error', { error: error.message });
    next(error);
  }
};

/**
 * Change password
 */
const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;
    
    // Get current password hash
    const result = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    // Verify current password
    const passwordMatch = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    
    if (!passwordMatch) {
      return res.status(401).json({
        error: 'Invalid password',
        message: 'Current password is incorrect'
      });
    }
    
    // Hash new password
    const newPasswordHash = await bcrypt.hash(newPassword, bcryptRounds);
    
    // Update password
    await query(
      'UPDATE users SET password_hash = $1 WHERE id = $2',
      [newPasswordHash, userId]
    );
    
    await logAudit(userId, 'PASSWORD_CHANGED', 'USER', userId, {}, req);
    
    logger.info('User password changed', { userId });
    
    res.json({
      message: 'Password changed successfully'
    });
    
  } catch (error) {
    logger.error('Change password error', { error: error.message });
    next(error);
  }
};

/**
 * Logout (client-side token removal, log for audit)
 */
const logout = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    await logAudit(userId, 'LOGOUT', 'USER', userId, {}, req);
    
    logger.info('User logged out', { userId });
    
    res.json({
      message: 'Logout successful'
    });
    
  } catch (error) {
    logger.error('Logout error', { error: error.message });
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout,
};
