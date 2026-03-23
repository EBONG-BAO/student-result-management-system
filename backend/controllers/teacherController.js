const Teacher = require('../models/Teacher');

async function getAll(req, res, next) {
  try {
    const { college_id = '', page = 1, limit = 20 } = req.query;
    const result = Teacher.getAll({ college_id, page: parseInt(page), limit: parseInt(limit) });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const teacher = Teacher.getById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ success: false, error: 'Teacher not found.' });
    }
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { employee_id, full_name, email } = req.body;
    if (!employee_id || !full_name || !email) {
      return res.status(400).json({ success: false, error: 'employee_id, full_name, and email are required.' });
    }
    const teacher = Teacher.create(req.body);
    res.status(201).json({ success: true, data: teacher });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'A teacher with this employee_id or email already exists.' });
    }
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const existing = Teacher.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Teacher not found.' });
    }
    const teacher = Teacher.update(req.params.id, req.body);
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const existing = Teacher.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Teacher not found.' });
    }
    const teacher = Teacher.delete(req.params.id);
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
}

async function getSubjects(req, res, next) {
  try {
    const existing = Teacher.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Teacher not found.' });
    }
    const subjects = Teacher.getSubjects(req.params.id);
    res.json({ success: true, data: subjects });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove, getSubjects };
