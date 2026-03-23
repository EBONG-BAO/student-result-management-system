const express = require('express');
const router = express.Router();
const { login, getProfile, changePassword } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// POST /api/auth/login - public
router.post('/login', login);

// GET /api/auth/profile - protected
router.get('/profile', verifyToken, getProfile);

// PUT /api/auth/change-password - protected
router.put('/change-password', verifyToken, changePassword);

module.exports = router;
