const { getDb } = require('../config/database');

const Student = {
  getAll({ college_id = '', program_id = '', page = 1, limit = 20, search = '' } = {}) {
    const db = getDb();
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = ['st.is_active = 1'];
    const params = [];

    if (college_id) {
      conditions.push('st.college_id = ?');
      params.push(college_id);
    }
    if (program_id) {
      conditions.push('st.program_id = ?');
      params.push(program_id);
    }
    if (search) {
      conditions.push('(st.full_name LIKE ? OR st.enrollment_no LIKE ? OR st.email LIKE ?)');
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const total = db.prepare(`SELECT COUNT(*) as count FROM students st ${where}`).get(...params).count;
    const students = db.prepare(`
      SELECT st.*,
             c.name as college_name, c.code as college_code,
             p.name as program_name, p.code as program_code
      FROM students st
      JOIN colleges c ON st.college_id = c.id
      JOIN programs p ON st.program_id = p.id
      ${where}
      ORDER BY st.enrollment_no ASC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), offset);

    return {
      data: students,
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
    return db.prepare('SELECT * FROM students WHERE id = ?').get(id);
  },

  create(data) {
    const db = getDb();
    const {
      enrollment_no, full_name, email, phone, date_of_birth, gender,
      college_id, program_id, admission_year, current_semester,
      batch, guardian_name, guardian_phone, photo_url
    } = data;

    const result = db.prepare(`
      INSERT INTO students (
        enrollment_no, full_name, email, phone, date_of_birth, gender,
        college_id, program_id, admission_year, current_semester,
        batch, guardian_name, guardian_phone, photo_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      enrollment_no, full_name, email,
      phone || null, date_of_birth || null, gender || null,
      college_id, program_id,
      admission_year, current_semester || 1,
      batch || null, guardian_name || null, guardian_phone || null,
      photo_url || null
    );
    return this.getById(result.lastInsertRowid);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];
    const allowed = [
      'enrollment_no', 'full_name', 'email', 'phone', 'date_of_birth', 'gender',
      'college_id', 'program_id', 'admission_year', 'current_semester',
      'batch', 'guardian_name', 'guardian_phone', 'photo_url', 'is_active'
    ];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return this.getById(id);

    fields.push('updated_at = datetime(\'now\')');
    values.push(id);
    db.prepare(`UPDATE students SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id) {
    const db = getDb();
    db.prepare('UPDATE students SET is_active = 0, updated_at = datetime(\'now\') WHERE id = ?').run(id);
    return this.getById(id);
  },

  getWithDetails(id) {
    const db = getDb();
    return db.prepare(`
      SELECT st.*,
             c.name as college_name, c.code as college_code,
             p.name as program_name, p.code as program_code,
             p.degree_type, p.duration_years, p.total_semesters
      FROM students st
      JOIN colleges c ON st.college_id = c.id
      JOIN programs p ON st.program_id = p.id
      WHERE st.id = ?
    `).get(id);
  },

  getTranscript(id) {
    const db = getDb();
    const results = db.prepare(`
      SELECT r.*,
             s.name as subject_name, s.code as subject_code,
             s.credit_hours, s.subject_type
      FROM results r
      JOIN subjects s ON r.subject_id = s.id
      WHERE r.student_id = ?
      ORDER BY r.semester ASC, s.name ASC
    `).all(id);

    // Group by semester
    const bySemester = {};
    for (const row of results) {
      const sem = row.semester;
      if (!bySemester[sem]) bySemester[sem] = [];
      bySemester[sem].push(row);
    }

    return bySemester;
  }
};

module.exports = Student;
