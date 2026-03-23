const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove } = require('../controllers/programController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/programs
router.get('/', getAll);

// GET /api/programs/:id
router.get('/:id', getById);

// POST /api/programs - admin only
router.post('/', requireAdmin, create);

// PUT /api/programs/:id - admin only
router.put('/:id', requireAdmin, update);

// DELETE /api/programs/:id - admin only
router.delete('/:id', requireAdmin, remove);

module.exports = router;
