const { getDb } = require('../config/database');
const Student = require('../models/Student');
const Result = require('../models/Result');
const Subject = require('../models/Subject');

async function studentTranscript(req, res, next) {
  try {
    const student = Student.getWithDetails(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }

    const allResults = Result.getByStudent(req.params.studentId);

    // Group by semester and calculate SGPA per semester
    const semesterMap = {};
    for (const r of allResults) {
      const sem = r.semester;
      if (!semesterMap[sem]) semesterMap[sem] = { results: [], sgpa: 0, totalCredits: 0, earnedCredits: 0 };
      semesterMap[sem].results.push(r);
      semesterMap[sem].totalCredits += r.credit_hours || 0;
      if (r.status === 'Pass') semesterMap[sem].earnedCredits += r.credit_hours || 0;
    }

    for (const sem of Object.keys(semesterMap)) {
      semesterMap[sem].sgpa = Result.calculateSGPA(req.params.studentId, parseInt(sem));
    }

    const semesters = Object.keys(semesterMap).map(sem => ({
      semester: parseInt(sem),
      sgpa: semesterMap[sem].sgpa,
      totalCredits: semesterMap[sem].totalCredits,
      earnedCredits: semesterMap[sem].earnedCredits,
      results: semesterMap[sem].results
    })).sort((a, b) => a.semester - b.semester);

    // CGPA
    let totalPoints = 0;
    let totalCredits = 0;
    for (const r of allResults) {
      if (r.grade_points !== null && r.credit_hours) {
        totalPoints += r.grade_points * r.credit_hours;
        totalCredits += r.credit_hours;
      }
    }
    const cgpa = totalCredits > 0 ? parseFloat((totalPoints / totalCredits).toFixed(2)) : 0;

    res.json({
      success: true,
      data: {
        student,
        semesters,
        cgpa,
        totalSubjects: allResults.length,
        passed: allResults.filter(r => r.status === 'Pass').length,
        failed: allResults.filter(r => r.status === 'Fail').length,
        totalCreditsEarned: totalCredits
      }
    });
  } catch (err) {
    next(err);
  }
}

async function classResult(req, res, next) {
  try {
    const { academicYear } = req.query;
    const subject = Subject.getById(req.params.subjectId);
    if (!subject) {
      return res.status(404).json({ success: false, error: 'Subject not found.' });
    }

    const results = Result.getBySubject(req.params.subjectId, academicYear);

    const total = results.length;
    const passed = results.filter(r => r.status === 'Pass').length;
    const failed = results.filter(r => r.status === 'Fail').length;
    const absent = results.filter(r => r.status === 'Absent').length;

    const marksArr = results.map(r => r.marks_obtained);
    const avgMarks = total > 0 ? parseFloat((marksArr.reduce((a, b) => a + b, 0) / total).toFixed(2)) : 0;
    const maxObtained = total > 0 ? Math.max(...marksArr) : 0;
    const minObtained = total > 0 ? Math.min(...marksArr) : 0;
    const passRate = total > 0 ? parseFloat(((passed / total) * 100).toFixed(2)) : 0;

    // Grade distribution
    const gradeDistribution = {};
    for (const r of results) {
      const g = r.grade || 'N/A';
      gradeDistribution[g] = (gradeDistribution[g] || 0) + 1;
    }

    res.json({
      success: true,
      data: {
        subject,
        academicYear: academicYear || 'All',
        results,
        summary: { total, passed, failed, absent, passRate, avgMarks, maxObtained, minObtained, gradeDistribution }
      }
    });
  } catch (err) {
    next(err);
  }
}

async function programResult(req, res, next) {
  try {
    const { semester, academicYear } = req.query;
    const db = getDb();

    const program = db.prepare('SELECT * FROM programs WHERE id = ?').get(req.params.programId);
    if (!program) {
      return res.status(404).json({ success: false, error: 'Program not found.' });
    }

    const conditions = ['st.program_id = ?', 'st.is_active = 1'];
    const params = [req.params.programId];

    if (semester) {
      conditions.push('r.semester = ?');
      params.push(semester);
    }
    if (academicYear) {
      conditions.push('r.academic_year = ?');
      params.push(academicYear);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;

    const results = db.prepare(`
      SELECT r.*,
             st.full_name as student_name, st.enrollment_no,
             s.name as subject_name, s.code as subject_code, s.credit_hours
      FROM results r
      JOIN students st ON r.student_id = st.id
      JOIN subjects s ON r.subject_id = s.id
      ${where}
      ORDER BY st.enrollment_no ASC, r.semester ASC, s.name ASC
    `).all(...params);

    // Group by student
    const studentMap = {};
    for (const r of results) {
      const key = r.student_id;
      if (!studentMap[key]) {
        studentMap[key] = {
          student_id: r.student_id,
          student_name: r.student_name,
          enrollment_no: r.enrollment_no,
          subjects: []
        };
      }
      studentMap[key].subjects.push(r);
    }

    const students = Object.values(studentMap).map(s => {
      const total = s.subjects.length;
      const passed = s.subjects.filter(r => r.status === 'Pass').length;
      const avgPct = total > 0
        ? parseFloat((s.subjects.reduce((acc, r) => acc + (r.marks_obtained / r.max_marks) * 100, 0) / total).toFixed(2))
        : 0;
      return { ...s, total, passed, failed: total - passed, avgPercentage: avgPct };
    });

    res.json({
      success: true,
      data: {
        program,
        semester: semester || 'All',
        academicYear: academicYear || 'All',
        students,
        totalStudents: students.length,
        totalResults: results.length
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { studentTranscript, classResult, programResult };
