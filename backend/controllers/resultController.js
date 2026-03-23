const Result = require('../models/Result');
const Subject = require('../models/Subject');
const Student = require('../models/Student');

function calcGrade(marksObtained, maxMarks) {
  const pct = (marksObtained / maxMarks) * 100;
  if (pct >= 90) return { grade: 'A+', grade_points: 10.0 };
  if (pct >= 80) return { grade: 'A',  grade_points: 9.0 };
  if (pct >= 70) return { grade: 'B+', grade_points: 8.0 };
  if (pct >= 60) return { grade: 'B',  grade_points: 7.0 };
  if (pct >= 50) return { grade: 'C+', grade_points: 6.0 };
  if (pct >= 40) return { grade: 'C',  grade_points: 5.0 };
  return { grade: 'F', grade_points: 0.0 };
}

async function getByStudent(req, res, next) {
  try {
    const { academicYear } = req.query;
    const results = Result.getByStudent(req.params.studentId, academicYear);
    res.json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
}

async function getBySubject(req, res, next) {
  try {
    const { academicYear } = req.query;
    const results = Result.getBySubject(req.params.subjectId, academicYear);
    res.json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const { student_id, subject_id, academic_year, semester, marks_obtained } = req.body;
    if (!student_id || !subject_id || !academic_year || !semester || marks_obtained === undefined) {
      return res.status(400).json({ success: false, error: 'student_id, subject_id, academic_year, semester, and marks_obtained are required.' });
    }

    const subject = Subject.getById(subject_id);
    if (!subject) {
      return res.status(404).json({ success: false, error: 'Subject not found.' });
    }

    const maxMarks = req.body.max_marks || subject.max_marks;
    const { grade, grade_points } = calcGrade(marks_obtained, maxMarks);
    const status = marks_obtained >= maxMarks * 0.4 ? 'Pass' : 'Fail';

    const result = Result.create({
      ...req.body,
      max_marks: maxMarks,
      grade,
      grade_points,
      status,
      entered_by: req.user.id
    });

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err.message && err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ success: false, error: 'Result for this student and subject already exists for this academic year.' });
    }
    next(err);
  }
}

async function bulkCreate(req, res, next) {
  try {
    const { subject_id, academic_year, semester, results } = req.body;

    if (!subject_id || !academic_year || !semester || !Array.isArray(results) || results.length === 0) {
      return res.status(400).json({ success: false, error: 'subject_id, academic_year, semester, and results array are required.' });
    }

    const subject = Subject.getById(subject_id);
    if (!subject) {
      return res.status(404).json({ success: false, error: 'Subject not found.' });
    }

    const prepared = results.map(r => {
      const maxMarks = r.max_marks || subject.max_marks;
      const { grade, grade_points } = calcGrade(r.marks_obtained, maxMarks);
      const status = r.marks_obtained >= maxMarks * 0.4 ? 'Pass' : 'Fail';
      return {
        student_id: r.student_id,
        subject_id,
        academic_year,
        semester,
        marks_obtained: r.marks_obtained,
        max_marks: maxMarks,
        grade,
        grade_points,
        status,
        remarks: r.remarks || null,
        entered_by: req.user.id
      };
    });

    const insertedIds = Result.bulkInsert(prepared);
    res.status(201).json({ success: true, data: { inserted: insertedIds.length, ids: insertedIds } });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const existing = Result.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Result not found.' });
    }

    const updateData = { ...req.body };

    // Recalculate grade if marks changed
    if (updateData.marks_obtained !== undefined) {
      const maxMarks = updateData.max_marks || existing.max_marks;
      const { grade, grade_points } = calcGrade(updateData.marks_obtained, maxMarks);
      const status = updateData.marks_obtained >= maxMarks * 0.4 ? 'Pass' : 'Fail';
      updateData.grade = grade;
      updateData.grade_points = grade_points;
      updateData.status = status;
    }

    const result = Result.update(req.params.id, updateData);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const existing = Result.getById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Result not found.' });
    }
    Result.delete(req.params.id);
    res.json({ success: true, data: { message: 'Result deleted successfully.' } });
  } catch (err) {
    next(err);
  }
}

async function getTranscript(req, res, next) {
  try {
    const student = Student.getWithDetails(req.params.studentId);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found.' });
    }

    const allResults = Result.getByStudent(req.params.studentId);

    // Group by semester
    const semesterMap = {};
    for (const r of allResults) {
      const sem = r.semester;
      if (!semesterMap[sem]) semesterMap[sem] = { results: [], sgpa: 0 };
      semesterMap[sem].results.push(r);
    }

    // Calculate SGPA per semester
    for (const sem of Object.keys(semesterMap)) {
      semesterMap[sem].sgpa = Result.calculateSGPA(req.params.studentId, parseInt(sem));
    }

    const semesters = Object.keys(semesterMap).map(sem => ({
      semester: parseInt(sem),
      sgpa: semesterMap[sem].sgpa,
      results: semesterMap[sem].results
    })).sort((a, b) => a.semester - b.semester);

    // Overall CGPA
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
        failed: allResults.filter(r => r.status === 'Fail').length
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getByStudent, getBySubject, create, bulkCreate, update, remove, getTranscript };
