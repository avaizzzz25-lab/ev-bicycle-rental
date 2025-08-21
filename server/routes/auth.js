const express = require('express');
const router = express.Router();

// Import controllers
const {
  register,
  login,
  getProfile,
  updateProfile,
  logout,
  changePassword
} = require('../controllers/authController');

// Import middleware
const { protect, authRateLimit } = require('../middleware/auth');

// Import validation
const {
  validateRegistration,
  validateLogin,
  validatePasswordChange,
  validateProfileUpdate
} = require('../utils/validation');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register',
  authRateLimit(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  validateRegistration,
  register
);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login',
  authRateLimit(10, 15 * 60 * 1000), // 10 attempts per 15 minutes
  validateLogin,
  login
);

// @route   GET /api/auth/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, getProfile);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile',
  protect,
  validateProfileUpdate,
  updateProfile
);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', protect, logout);

// @route   PUT /api/auth/change-password
// @desc    Change password
// @access  Private
router.put('/change-password',
  protect,
  validatePasswordChange,
  changePassword
);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Password reset endpoint will be implemented in next phase'
  });
});

// @route   POST /api/auth/reset-password
// @desc    Reset password
// @access  Public
router.post('/reset-password', (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Password reset endpoint will be implemented in next phase'
  });
});

module.exports = router;
