const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, getSubjects } = require('../controllers/teacherController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/teachers
router.get('/', getAll);

// GET /api/teachers/:id
router.get('/:id', getById);

// GET /api/teachers/:id/subjects
router.get('/:id/subjects', getSubjects);

// POST /api/teachers - admin only
router.post('/', requireAdmin, create);

// PUT /api/teachers/:id - admin only
router.put('/:id', requireAdmin, update);

// DELETE /api/teachers/:id - admin only
router.delete('/:id', requireAdmin, remove);

module.exports = router;
