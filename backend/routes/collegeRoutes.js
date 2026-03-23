const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, getStats } = require('../controllers/collegeController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/colleges
router.get('/', getAll);

// GET /api/colleges/:id
router.get('/:id', getById);

// GET /api/colleges/:id/stats
router.get('/:id/stats', getStats);

// POST /api/colleges - admin only
router.post('/', requireAdmin, create);

// PUT /api/colleges/:id - admin only
router.put('/:id', requireAdmin, update);

// DELETE /api/colleges/:id - admin only
router.delete('/:id', requireAdmin, remove);

module.exports = router;
