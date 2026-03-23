const Subject = require('../models/Subject');

async function getAll(req, res, next) {
  try {
    const { program_id = '', semester = '' } = req.query;
    const subjects = Subject.getAll({ program_id, semester });
    res.json({ success: true, data: subjects });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const subject = Subject.getById(req.params.id);
    if (!subject) {
      return res.status(404).json({ success: false, error: 'Subject not found.' });
    }
    res.json({ success: true, data: subject });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { program_id, name, code, semester } = req.body;
    if (!program_id || !name || !code || !semester) {
      return res.status(400).json({ success: false, error: 'program_id, name, code, and semester are required.' });
    }
    const subject = Subject.create(req.body);
    res.status(201).json({ success: true, data: subject });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'A subject with this code already exists.' });
    }
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const existing = Subject.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Subject not found.' });
    }
    const subject = Subject.update(req.params.id, req.body);
    res.json({ success: true, data: subject });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const existing = Subject.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Subject not found.' });
    }
    const subject = Subject.delete(req.params.id);
    res.json({ success: true, data: subject });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };
