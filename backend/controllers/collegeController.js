const College = require('../models/College');

async function getAll(req, res, next) {
  try {
    const colleges = College.getAll();
    res.json({ success: true, data: colleges });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const college = College.getById(req.params.id);
    if (!college) {
      return res.status(404).json({ success: false, error: 'College not found.' });
    }
    res.json({ success: true, data: college });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { name, code } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, error: 'Name and code are required.' });
    }
    const college = College.create(req.body);
    res.status(201).json({ success: true, data: college });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'A college with this code already exists.' });
    }
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const existing = College.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'College not found.' });
    }
    const college = College.update(req.params.id, req.body);
    res.json({ success: true, data: college });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const existing = College.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'College not found.' });
    }
    const college = College.delete(req.params.id);
    res.json({ success: true, data: college });
  } catch (err) {
    next(err);
  }
}

async function getStats(req, res, next) {
  try {
    const stats = College.getStats(req.params.id);
    if (!stats) {
      return res.status(404).json({ success: false, error: 'College not found.' });
    }
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove, getStats };
