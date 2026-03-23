const { getDb } = require('../config/database');

const Result = {
  getByStudent(studentId, academicYear) {
    const db = getDb();
    const params = [studentId];
    let yearFilter = '';
    if (academicYear) {
      yearFilter = 'AND r.academic_year = ?';
      params.push(academicYear);
    }
    return db.prepare(`
      SELECT r.*,
             s.name as subject_name, s.code as subject_code,
             s.credit_hours, s.subject_type
      FROM results r
      JOIN subjects s ON r.subject_id = s.id
      WHERE r.student_id = ?
      ${yearFilter}
      ORDER BY r.semester ASC, s.name ASC
    `).all(...params);
  },

  getBySubject(subjectId, academicYear) {
    const db = getDb();
    const params = [subjectId];
    let yearFilter = '';
    if (academicYear) {
      yearFilter = 'AND r.academic_year = ?';
      params.push(academicYear);
    }
    return db.prepare(`
      SELECT r.*,
             st.full_name as student_name, st.enrollment_no
      FROM results r
      JOIN students st ON r.student_id = st.id
      WHERE r.subject_id = ?
      ${yearFilter}
      ORDER BY st.enrollment_no ASC
    `).all(...params);
  },

  create(data) {
    const db = getDb();
    const { student_id, subject_id, academic_year, semester, marks_obtained, max_marks, grade, grade_points, status, remarks, entered_by } = data;
    const result = db.prepare(`
      INSERT INTO results (student_id, subject_id, academic_year, semester, marks_obtained, max_marks, grade, grade_points, status, remarks, entered_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      student_id, subject_id, academic_year, semester,
      marks_obtained, max_marks || 100,
      grade || null, grade_points || null,
      status || 'Pass', remarks || null,
      entered_by || null
    );
    return this.getById(result.lastInsertRowid);
  },

  getById(id) {
    const db = getDb();
    return db.prepare('SELECT * FROM results WHERE id = ?').get(id);
  },

  update(id, data) {
    const db = getDb();
    const fields = [];
    const values = [];
    const allowed = ['marks_obtained', 'max_marks', 'grade', 'grade_points', 'status', 'remarks'];

    for (const key of allowed) {
      if (data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    }

    if (fields.length === 0) return this.getById(id);

    fields.push('updated_at = datetime(\'now\')');
    values.push(id);
    db.prepare(`UPDATE results SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.getById(id);
  },

  delete(id) {
    const db = getDb();
    db.prepare('DELETE FROM results WHERE id = ?').run(id);
  },

  getStudentSemesterResults(studentId, semester, academicYear) {
    const db = getDb();
    const params = [studentId, semester];
    let yearFilter = '';
    if (academicYear) {
      yearFilter = 'AND r.academic_year = ?';
      params.push(academicYear);
    }
    return db.prepare(`
      SELECT r.*,
             s.name as subject_name, s.code as subject_code,
             s.credit_hours, s.subject_type
      FROM results r
      JOIN subjects s ON r.subject_id = s.id
      WHERE r.student_id = ? AND r.semester = ?
      ${yearFilter}
      ORDER BY s.name ASC
    `).all(...params);
  },

  calculateSGPA(studentId, semester, academicYear) {
    const db = getDb();
    const params = [studentId, semester];
    let yearFilter = '';
    if (academicYear) {
      yearFilter = 'AND r.academic_year = ?';
      params.push(academicYear);
    }
    const rows = db.prepare(`
      SELECT r.grade_points, s.credit_hours
      FROM results r
      JOIN subjects s ON r.subject_id = s.id
      WHERE r.student_id = ? AND r.semester = ?
      ${yearFilter}
      AND r.grade_points IS NOT NULL
    `).all(...params);

    if (rows.length === 0) return 0;

    let totalPoints = 0;
    let totalCredits = 0;
    for (const row of rows) {
      totalPoints += row.grade_points * row.credit_hours;
      totalCredits += row.credit_hours;
    }

    return totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;
  },

  bulkInsert(resultsArray) {
    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO results (student_id, subject_id, academic_year, semester, marks_obtained, max_marks, grade, grade_points, status, remarks, entered_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((rows) => {
      const inserted = [];
      for (const data of rows) {
        const r = stmt.run(
          data.student_id, data.subject_id, data.academic_year, data.semester,
          data.marks_obtained, data.max_marks || 100,
          data.grade || null, data.grade_points || null,
          data.status || 'Pass', data.remarks || null,
          data.entered_by || null
        );
        inserted.push(r.lastInsertRowid);
      }
      return inserted;
    });

    return insertMany(resultsArray);
  }
};

module.exports = Result;
