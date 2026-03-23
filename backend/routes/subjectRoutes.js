const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove } = require('../controllers/subjectController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/subjects
router.get('/', getAll);

// GET /api/subjects/:id
router.get('/:id', getById);

// POST /api/subjects - admin only
router.post('/', requireAdmin, create);

// PUT /api/subjects/:id - admin only
router.put('/:id', requireAdmin, update);

// DELETE /api/subjects/:id - admin only
router.delete('/:id', requireAdmin, remove);

module.exports = router;
