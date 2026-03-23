const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/dashboardController');

// GET /api/dashboard
router.get('/', getStats);

module.exports = router;
