const { getDb } = require('../config/database');

const College = {
  getAll() {
    const db = getDb();
    return db.prepare(
      'SELECT * FROM colleges WHERE is_active = 1 ORDER BY name ASC'
    ).all();
  },

  getById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM colleges WHERE id = ?').get(id);
  },

  create(data) {
    const db = getDb();
    const { name, code, description, dean, email, phone } = data;
    const result = db.prepare(`
      INSERT INTO colleges (name, code, description, dean, email, phone)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, code, description || null, dean || null, email || null, phone || null);
    return this.getById(result.lastInsertRowid);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];
    const allowed = ['name', 'code', 'description', 'dean', 'email', 'phone', 'is_active'];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    db.prepare(`UPDATE colleges SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id) {
    const db = getDb();
    db.prepare('UPDATE colleges SET is_active = 0 WHERE id = ?').run(id);
    return this.getById(id);
  },

  getStats(id) {
    const db = getDb();
    const college = this.getById(id);
    if (!college) return null;

    const programCount = db.prepare(
      'SELECT COUNT(*) as count FROM programs WHERE college_id = ? AND is_active = 1'
    ).get(id).count;

    const studentCount = db.prepare(
      'SELECT COUNT(*) as count FROM students WHERE college_id = ? AND is_active = 1'
    ).get(id).count;

    const teacherCount = db.prepare(
      'SELECT COUNT(*) as count FROM teachers WHERE college_id = ? AND is_active = 1'
    ).get(id).count;

    return {
      ...college,
      programCount,
      studentCount,
      teacherCount
    };
  }
};

module.exports = College;
