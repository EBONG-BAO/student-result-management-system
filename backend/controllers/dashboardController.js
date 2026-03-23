const { getDb } = require('../config/database');

async function getStats(req, res, next) {
  try {
    const db = getDb();

    const totalStudents = db.prepare("SELECT COUNT(*) as count FROM students WHERE is_active = 1").get().count;
    const totalTeachers = db.prepare("SELECT COUNT(*) as count FROM teachers WHERE is_active = 1").get().count;
    const totalSubjects = db.prepare("SELECT COUNT(*) as count FROM subjects WHERE is_active = 1").get().count;
    const totalColleges = db.prepare("SELECT COUNT(*) as count FROM colleges WHERE is_active = 1").get().count;
    const totalPrograms = db.prepare("SELECT COUNT(*) as count FROM programs WHERE is_active = 1").get().count;

    const passRateRow = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Pass' THEN 1 ELSE 0 END) as passed
      FROM results
    `).get();
    const passRate = passRateRow.total > 0
      ? parseFloat(((passRateRow.passed / passRateRow.total) * 100).toFixed(2))
      : 0;

    const recentResults = db.prepare(`
      SELECT r.id, r.marks_obtained, r.max_marks, r.grade, r.status, r.academic_year,
             r.semester, r.entered_at,
             st.full_name as student_name, st.enrollment_no,
             s.name as subject_name, s.code as subject_code
      FROM results r
      JOIN students st ON r.student_id = st.id
      JOIN subjects s ON r.subject_id = s.id
      ORDER BY r.entered_at DESC
      LIMIT 10
    `).all();

    const topStudents = db.prepare(`
      SELECT st.id, st.full_name, st.enrollment_no,
             p.name as program_name,
             AVG(r.marks_obtained * 100.0 / r.max_marks) as avg_percentage,
             AVG(r.grade_points) as avg_grade_points,
             COUNT(r.id) as total_subjects
      FROM students st
      JOIN results r ON r.student_id = st.id
      JOIN programs p ON st.program_id = p.id
      WHERE st.is_active = 1
      GROUP BY st.id
      HAVING total_subjects > 0
      ORDER BY avg_percentage DESC
      LIMIT 5
    `).all();

    const collegeWiseStudents = db.prepare(`
      SELECT c.name as college_name, c.code as college_code, COUNT(st.id) as student_count
      FROM colleges c
      LEFT JOIN students st ON st.college_id = c.id AND st.is_active = 1
      WHERE c.is_active = 1
      GROUP BY c.id
      ORDER BY student_count DESC
    `).all();

    const programWiseStudents = db.prepare(`
      SELECT p.name as program_name, p.code as program_code, COUNT(st.id) as student_count
      FROM programs p
      LEFT JOIN students st ON st.program_id = p.id AND st.is_active = 1
      WHERE p.is_active = 1
      GROUP BY p.id
      ORDER BY student_count DESC
    `).all();

    res.json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        totalSubjects,
        totalColleges,
        totalPrograms,
        passRate,
        recentResults,
        topStudents,
        collegeWiseStudents,
        programWiseStudents
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
