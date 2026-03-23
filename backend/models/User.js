const { getDb } = require('../config/database');

const User = {
  findByUsername(username) {
    const db = getDb();
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findById(id) {
    const db = getDb();
    return db.prepare(
      'SELECT id, username, email, role, full_name, is_active, created_at, updated_at FROM users WHERE id = ?'
    ).get(id);
  },

  create(data) {
    const db = getDb();
    const { username, email, password, role, full_name } = data;
    const result = db.prepare(`
      INSERT INTO users (username, email, password, role, full_name)
      VALUES (?, ?, ?, ?, ?)
    `).run(username, email, password, role || 'staff', full_name);
    return this.findById(result.lastInsertRowid);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];

    if (data.email     !== undefined) { fields.push('email = ?');     values.push(data.email); }
    if (data.password  !== undefined) { fields.push('password = ?');  values.push(data.password); }
    if (data.role      !== undefined) { fields.push('role = ?');      values.push(data.role); }
    if (data.full_name !== undefined) { fields.push('full_name = ?'); values.push(data.full_name); }
    if (data.is_active !== undefined) { fields.push('is_active = ?'); values.push(data.is_active); }

    if (fields.length === 0) return this.findById(id);

    fields.push('updated_at = datetime(\'now\')');
    values.push(id);

    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id);
  },

  getAll({ page = 1, limit = 20, role = '' } = {}) {
    const db = getDb();
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = [];
    const params = [];

    if (role) {
      conditions.push('role = ?');
      params.push(role);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) as count FROM users ${where}`).get(...params).count;
    const users = db.prepare(`
      SELECT id, username, email, role, full_name, is_active, created_at, updated_at
      FROM users ${where}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), offset);

    return {
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    };
  },

  deactivate(id) {
    const db = getDb();
    db.prepare(
      'UPDATE users SET is_active = 0, updated_at = datetime(\'now\') WHERE id = ?'
    ).run(id);
    return this.findById(id);
  }
};

module.exports = User;
