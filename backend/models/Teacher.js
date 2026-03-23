const { getDb } = require('../config/database');

const Teacher = {
  getAll({ college_id = '', page = 1, limit = 20 } = {}) {
    const db = getDb();
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = ['t.is_active = 1'];
    const params = [];

    if (college_id) {
      conditions.push('t.college_id = ?');
      params.push(college_id);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const total = db.prepare(`SELECT COUNT(*) as count FROM teachers t ${where}`).get(...params).count;
    const teachers = db.prepare(`
      SELECT t.*, c.name as college_name, c.code as college_code
      FROM teachers t
      LEFT JOIN colleges c ON t.college_id = c.id
      ${where}
      ORDER BY t.full_name ASC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), offset);

    return {
      data: teachers,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    };
  },

  getById(id) {
    const db = getDb();
    return db.prepare(`
      SELECT t.*, c.name as college_name, c.code as college_code
      FROM teachers t
      LEFT JOIN colleges c ON t.college_id = c.id
      WHERE t.id = ?
    `).get(id);
  },

  create(data) {
    const db = getDb();
    const { user_id, employee_id, full_name, email, phone, qualification, specialization, college_id, designation } = data;
    const result = db.prepare(`
      INSERT INTO teachers (user_id, employee_id, full_name, email, phone, qualification, specialization, college_id, designation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      user_id || null, employee_id, full_name, email,
      phone || null, qualification || null, specialization || null,
      college_id || null, designation || 'Lecturer'
    );
    return this.getById(result.lastInsertRowid);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];
    const allowed = ['user_id', 'employee_id', 'full_name', 'email', 'phone', 'qualification', 'specialization', 'college_id', 'designation', 'is_active'];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    db.prepare(`UPDATE teachers SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id) {
    const db = getDb();
    db.prepare('UPDATE teachers SET is_active = 0 WHERE id = ?').run(id);
    return this.getById(id);
  },

  getSubjects(teacherId) {
    const db = getDb();
    return db.prepare(`
      SELECT s.*, p.name as program_name, p.code as program_code
      FROM subjects s
      JOIN programs p ON s.program_id = p.id
      WHERE s.teacher_id = ? AND s.is_active = 1
      ORDER BY s.semester ASC, s.name ASC
    `).all(teacherId);
  }
};

module.exports = Teacher;
