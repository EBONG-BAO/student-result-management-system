const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, getTranscript } = require('../controllers/studentController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/students
router.get('/', getAll);

// GET /api/students/:id
router.get('/:id', getById);

// GET /api/students/:id/transcript
router.get('/:id/transcript', getTranscript);

// POST /api/students - admin only
router.post('/', requireAdmin, create);

// PUT /api/students/:id - admin only
router.put('/:id', requireAdmin, update);

// DELETE /api/students/:id - admin only
router.delete('/:id', requireAdmin, remove);

module.exports = router;
