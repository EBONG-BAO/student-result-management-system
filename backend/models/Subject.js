const { getDb } = require('../config/database');

const Subject = {
  getAll({ program_id = '', semester = '' } = {}) {
    const db = getDb();
    const conditions = ['s.is_active = 1'];
    const params = [];

    if (program_id) {
      conditions.push('s.program_id = ?');
      params.push(program_id);
    }
    if (semester) {
      conditions.push('s.semester = ?');
      params.push(semester);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    return db.prepare(`
      SELECT s.*,
             p.name as program_name, p.code as program_code,
             t.full_name as teacher_name, t.employee_id
      FROM subjects s
      JOIN programs p ON s.program_id = p.id
      LEFT JOIN teachers t ON s.teacher_id = t.id
      ${where}
      ORDER BY s.semester ASC, s.name ASC
    `).all(...params);
  },

  getById(id) {
    const db = getDb();
    return db.prepare(`
      SELECT s.*,
             p.name as program_name, p.code as program_code,
             t.full_name as teacher_name, t.employee_id
      FROM subjects s
      JOIN programs p ON s.program_id = p.id
      LEFT JOIN teachers t ON s.teacher_id = t.id
      WHERE s.id = ?
    `).get(id);
  },

  create(data) {
    const db = getDb();
    const { program_id, teacher_id, name, code, semester, credit_hours, max_marks, pass_marks, subject_type } = data;
    const result = db.prepare(`
      INSERT INTO subjects (program_id, teacher_id, name, code, semester, credit_hours, max_marks, pass_marks, subject_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      program_id, teacher_id || null, name, code,
      semester, credit_hours || 3,
      max_marks || 100, pass_marks || 40,
      subject_type || 'Theory'
    );
    return this.getById(result.lastInsertRowid);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];
    const allowed = ['program_id', 'teacher_id', 'name', 'code', 'semester', 'credit_hours', 'max_marks', 'pass_marks', 'subject_type', 'is_active'];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    db.prepare(`UPDATE subjects SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id) {
    const db = getDb();
    db.prepare('UPDATE subjects SET is_active = 0 WHERE id = ?').run(id);
    return this.getById(id);
  },

  getByProgram(programId, semester) {
    const db = getDb();
    const params = [programId];
    let semFilter = '';
    if (semester) {
      semFilter = 'AND s.semester = ?';
      params.push(semester);
    }
    return db.prepare(`
      SELECT s.*,
             t.full_name as teacher_name, t.employee_id
      FROM subjects s
      LEFT JOIN teachers t ON s.teacher_id = t.id
      WHERE s.program_id = ? AND s.is_active = 1
      ${semFilter}
      ORDER BY s.semester ASC, s.name ASC
    `).all(...params);
  }
};

module.exports = Subject;
