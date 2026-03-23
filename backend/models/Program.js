const { getDb } = require('../config/database');

const Program = {
  getAll({ college_id = '' } = {}) {
    const db = getDb();
    const conditions = ['p.is_active = 1'];
    const params = [];

    if (college_id) {
      conditions.push('p.college_id = ?');
      params.push(college_id);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    return db.prepare(`
      SELECT p.*, c.name as college_name, c.code as college_code
      FROM programs p
      JOIN colleges c ON p.college_id = c.id
      ${where}
      ORDER BY c.name ASC, p.name ASC
    `).all(...params);
  },

  getById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM programs WHERE id = ?').get(id);
  },

  create(data) {
    const db = getDb();
    const { college_id, name, code, degree_type, duration_years, total_semesters, description } = data;
    const result = db.prepare(`
      INSERT INTO programs (college_id, name, code, degree_type, duration_years, total_semesters, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      college_id, name, code, degree_type,
      duration_years || 4, total_semesters || 8,
      description || null
    );
    return this.getById(result.lastInsertRowid);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];
    const allowed = ['college_id', 'name', 'code', 'degree_type', 'duration_years', 'total_semesters', 'description', 'is_active'];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    db.prepare(`UPDATE programs SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id) {
    const db = getDb();
    db.prepare('UPDATE programs SET is_active = 0 WHERE id = ?').run(id);
    return this.getById(id);
  },

  getWithCollege(id) {
    const db = getDb();
    return db.prepare(`
      SELECT p.*, c.name as college_name, c.code as college_code,
             c.dean, c.email as college_email
      FROM programs p
      JOIN colleges c ON p.college_id = c.id
      WHERE p.id = ?
    `).get(id);
  }
};

module.exports = Program;
