const jwt = require('jsonwebtoken');

/**
 * JWT Utility Functions
 */

// Generate JWT token
const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE || '7d') => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn,
    issuer: 'ev-bicycle-rental',
    audience: 'ev-bicycle-users'
  });
};

// Verify JWT token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET, {
      issuer: 'ev-bicycle-rental',
      audience: 'ev-bicycle-users'
    });
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Generate access token for user
const generateAccessToken = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified
  };
  
  return generateToken(payload, '24h'); // Access token expires in 24 hours
};

// Generate refresh token for user
const generateRefreshToken = (user) => {
  const payload = {
    id: user._id,
    type: 'refresh'
  };
  
  return generateToken(payload, '30d'); // Refresh token expires in 30 days
};

// Generate password reset token
const generatePasswordResetToken = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    type: 'password-reset',
    timestamp: Date.now()
  };
  
  return generateToken(payload, '1h'); // Reset token expires in 1 hour
};

// Generate email verification token
const generateEmailVerificationToken = (user) => {
  const payload = {
    id: user._id,
    email: user.email,
    type: 'email-verification'
  };
  
  return generateToken(payload, '24h'); // Verification token expires in 24 hours
};

// Extract token from request headers
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader) {
    return null;
  }
  
  // Check for Bearer token format
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  // Return the token as is if not in Bearer format
  return authHeader;
};

// Decode token without verification (for debugging)
const decodeToken = (token) => {
  try {
    return jwt.decode(token, { complete: true });
  } catch (error) {
    return null;
  }
};

// Check if token is expired
const isTokenExpired = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return true;
    }
    
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (error) {
    return true;
  }
};

// Get token expiration time
const getTokenExpiration = (token) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      return null;
    }
    
    return new Date(decoded.exp * 1000);
  } catch (error) {
    return null;
  }
};

// Refresh access token using refresh token
const refreshAccessToken = async (refreshToken) => {
  try {
    const decoded = verifyToken(refreshToken);
    
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid refresh token type');
    }
    
    // Get user from database
    const User = require('../models/User');
    const user = await User.findById(decoded.id);
    
    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }
    
    // Generate new access token
    return generateAccessToken(user);
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

// Blacklist for invalidated tokens (in production, use Redis)
const tokenBlacklist = new Set();

// Add token to blacklist
const blacklistToken = (token) => {
  tokenBlacklist.add(token);
};

// Check if token is blacklisted
const isTokenBlacklisted = (token) => {
  return tokenBlacklist.has(token);
};

// Clear expired tokens from blacklist (cleanup function)
const cleanupBlacklist = () => {
  const now = Math.floor(Date.now() / 1000);
  
  for (const token of tokenBlacklist) {
    try {
      const decoded = jwt.decode(token);
      if (decoded && decoded.exp && decoded.exp < now) {
        tokenBlacklist.delete(token);
      }
    } catch (error) {
      // Remove invalid tokens
      tokenBlacklist.delete(token);
    }
  }
};

// Run cleanup every hour
setInterval(cleanupBlacklist, 60 * 60 * 1000);

module.exports = {
  generateToken,
  verifyToken,
  generateAccessToken,
  generateRefreshToken,
  generatePasswordResetToken,
  generateEmailVerificationToken,
  extractTokenFromHeader,
  decodeToken,
  isTokenExpired,
  getTokenExpiration,
  refreshAccessToken,
  blacklistToken,
  isTokenBlacklisted,
  cleanupBlacklist
};
