require('dotenv').config();

module.exports = {
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  
  // Bcrypt rounds
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
  
  // Token header name
  tokenHeader: 'authorization',
  tokenPrefix: 'Bearer',
};
