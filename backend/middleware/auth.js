const jwt = require('jsonwebtoken');
const { jwtSecret, tokenHeader, tokenPrefix } = require('../config/auth');

/**
 * Authentication middleware
 * Verifies JWT token and attaches user info to request
 */
const authenticateToken = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers[tokenHeader];
    const token = authHeader && authHeader.startsWith(tokenPrefix) 
      ? authHeader.slice(tokenPrefix.length + 1) 
      : null;
    
    if (!token) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'No token provided' 
      });
    }
    
    // Verify token
    jwt.verify(token, jwtSecret, (err, decoded) => {
      if (err) {
        return res.status(403).json({ 
          error: 'Invalid token',
          message: 'Token verification failed' 
        });
      }
      
      // Attach user info to request
      req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
        firstName: decoded.firstName,
        lastName: decoded.lastName
      };
      
      next();
    });
  } catch (error) {
    return res.status(500).json({ 
      error: 'Authentication error',
      message: error.message 
    });
  }
};

/**
 * Role-based authorization middleware
 * Requires authentication first
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'User not authenticated' 
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Access denied',
        message: `This action requires one of the following roles: ${allowedRoles.join(', ')}` 
      });
    }
    
    next();
  };
};

/**
 * Optional authentication
 * Attaches user if token is valid, but doesn't require it
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers[tokenHeader];
    const token = authHeader && authHeader.startsWith(tokenPrefix) 
      ? authHeader.slice(tokenPrefix.length + 1) 
      : null;
    
    if (token) {
      jwt.verify(token, jwtSecret, (err, decoded) => {
        if (!err) {
          req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            firstName: decoded.firstName,
            lastName: decoded.lastName
          };
        }
      });
    }
    
    next();
  } catch (error) {
    next();
  }
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  optionalAuth,
};
