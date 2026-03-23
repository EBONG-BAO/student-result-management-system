const express = require('express');
const router = express.Router();
const { getByStudent, getBySubject, create, bulkCreate, update, remove, getTranscript } = require('../controllers/resultController');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/results/transcript/:studentId
router.get('/transcript/:studentId', getTranscript);

// GET /api/results/student/:studentId
router.get('/student/:studentId', getByStudent);

// GET /api/results/subject/:subjectId
router.get('/subject/:subjectId', getBySubject);

// POST /api/results
router.post('/', create);

// POST /api/results/bulk
router.post('/bulk', bulkCreate);

// PUT /api/results/:id
router.put('/:id', update);

// DELETE /api/results/:id - admin only
router.delete('/:id', requireAdmin, remove);

module.exports = router;
