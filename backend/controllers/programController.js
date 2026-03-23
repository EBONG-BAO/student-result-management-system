const Program = require('../models/Program');

async function getAll(req, res, next) {
  try {
    const { college_id = '' } = req.query;
    const programs = Program.getAll({ college_id });
    res.json({ success: true, data: programs });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const program = Program.getWithCollege(req.params.id);
    if (!program) {
      return res.status(404).json({ success: false, error: 'Program not found.' });
    }
    res.json({ success: true, data: program });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { college_id, name, code, degree_type } = req.body;
    if (!college_id || !name || !code || !degree_type) {
      return res.status(400).json({ success: false, error: 'college_id, name, code, and degree_type are required.' });
    }
    const program = Program.create(req.body);
    res.status(201).json({ success: true, data: program });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'A program with this code already exists.' });
    }
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const existing = Program.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Program not found.' });
    }
    const program = Program.update(req.params.id, req.body);
    res.json({ success: true, data: program });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const existing = Program.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Program not found.' });
    }
    const program = Program.delete(req.params.id);
    res.json({ success: true, data: program });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };
