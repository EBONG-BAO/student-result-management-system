const express = require('express');
const router = express.Router();
const { studentTranscript, classResult, programResult } = require('../controllers/reportController');

// GET /api/reports/transcript/:studentId
router.get('/transcript/:studentId', studentTranscript);

// GET /api/reports/class/:subjectId
router.get('/class/:subjectId', classResult);

// GET /api/reports/program/:programId
router.get('/program/:programId', programResult);

module.exports = router;
