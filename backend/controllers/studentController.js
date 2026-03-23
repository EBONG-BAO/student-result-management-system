const Student = require('../models/Student');
const { getDb } = require('../config/database');

function logAudit(userId, action, entityId, details, ip) {
  try {
    const db = getDb();
    db.prepare(`
      INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, ip_address)
      VALUES (?, ?, 'students', ?, ?, ?)
    `).run(userId, action, entityId, JSON.stringify(details), ip || 'unknown');
  } catch (e) {
    // Non-critical
  }
}

async function getAll(req, res, next) {
  try {
    const { college_id = '', program_id = '', page = 1, limit = 20, search = '' } = req.query;
    const result = Student.getAll({
      college_id, program_id,
      page: parseInt(page), limit: parseInt(limit),
      search
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const student = Student.getWithDetails(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { enrollment_no, full_name, email, college_id, program_id, admission_year } = req.body;
    if (!enrollment_no || !full_name || !email || !college_id || !program_id || !admission_year) {
      return res.status(400).json({ success: false, error: 'enrollment_no, full_name, email, college_id, program_id, and admission_year are required.' });
    }
    const student = Student.create(req.body);
    logAudit(req.user.id, 'CREATE_STUDENT', student.id, { enrollment_no }, req.ip);
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'A student with this enrollment number or email already exists.' });
    }
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const existing = Student.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }
    const student = Student.update(req.params.id, req.body);
    logAudit(req.user.id, 'UPDATE_STUDENT', parseInt(req.params.id), req.body, req.ip);
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const existing = Student.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }
    const student = Student.delete(req.params.id);
    logAudit(req.user.id, 'DELETE_STUDENT', parseInt(req.params.id), {}, req.ip);
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
}

async function getTranscript(req, res, next) {
  try {
    const student = Student.getWithDetails(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }
    const transcript = Student.getTranscript(req.params.id);
    res.json({ success: true, data: { student, transcript } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove, getTranscript };
