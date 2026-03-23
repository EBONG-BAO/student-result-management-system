require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initializeDatabase, getDb } = require('../config/database');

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

async function seed() {
  initializeDatabase();
  const db = getDb();

  // Check if already seeded
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (existingUsers.count > 0) {
    console.log('Database already seeded. Skipping...');
    process.exit(0);
  }

  console.log('Seeding database...');

  // ─────────────────────────────────────────
  // 1. USERS: 1 admin + 5 teachers + 1 staff
  // ─────────────────────────────────────────
  const adminPwd    = await bcrypt.hash('admin123',   10);
  const teacherPwd  = await bcrypt.hash('teacher123', 10);
  const staffPwd    = await bcrypt.hash('staff123',   10);

  const insertUser = db.prepare(`
    INSERT INTO users (username, email, password, role, full_name)
    VALUES (?, ?, ?, ?, ?)
  `);

  const usersData = [
    { username: 'admin',    email: 'admin@srms.edu',    password: adminPwd,   role: 'admin',   full_name: 'System Administrator' },
    { username: 'teacher1', email: 'teacher1@srms.edu', password: teacherPwd, role: 'teacher', full_name: 'Dr. Rajesh Kumar' },
    { username: 'teacher2', email: 'teacher2@srms.edu', password: teacherPwd, role: 'teacher', full_name: 'Prof. Sunita Sharma' },
    { username: 'teacher3', email: 'teacher3@srms.edu', password: teacherPwd, role: 'teacher', full_name: 'Dr. Amit Verma' },
    { username: 'teacher4', email: 'teacher4@srms.edu', password: teacherPwd, role: 'teacher', full_name: 'Prof. Priya Mehta' },
    { username: 'teacher5', email: 'teacher5@srms.edu', password: teacherPwd, role: 'teacher', full_name: 'Dr. Vikram Singh' },
    { username: 'staff1',   email: 'staff1@srms.edu',   password: staffPwd,   role: 'staff',   full_name: 'Ravi Gupta' }
  ];

  const userIds = [];
  for (const u of usersData) {
    const r = insertUser.run(u.username, u.email, u.password, u.role, u.full_name);
    userIds.push(r.lastInsertRowid);
  }
  console.log(`Created ${usersData.length} users`);

  // ─────────────────────────────────────────
  // 2. COLLEGES (4)
  // ─────────────────────────────────────────
  const insertCollege = db.prepare(`
    INSERT INTO colleges (name, code, description, dean, email, phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const collegesData = [
    { name: 'College of Engineering and Technology', code: 'CET', description: 'Engineering and Technology programs', dean: 'Dr. Arvind Patel', email: 'cet@srms.edu', phone: '9800000001' },
    { name: 'College of Business Administration',    code: 'CBA', description: 'Business and Management programs',    dean: 'Dr. Neha Joshi',   email: 'cba@srms.edu', phone: '9800000002' },
    { name: 'College of Science',                    code: 'COS', description: 'Pure and Applied Science programs',  dean: 'Dr. Suresh Nair',  email: 'cos@srms.edu', phone: '9800000003' },
    { name: 'College of Arts and Humanities',        code: 'CAH', description: 'Arts, Literature and Humanities',    dean: 'Dr. Anita Rao',    email: 'cah@srms.edu', phone: '9800000004' }
  ];

  const collegeIds = [];
  for (const c of collegesData) {
    const r = insertCollege.run(c.name, c.code, c.description, c.dean, c.email, c.phone);
    collegeIds.push(r.lastInsertRowid);
  }
  console.log(`Created ${collegesData.length} colleges`);

  // ─────────────────────────────────────────
  // 3. PROGRAMS (7)
  // ─────────────────────────────────────────
  const insertProgram = db.prepare(`
    INSERT INTO programs (college_id, name, code, degree_type, duration_years, total_semesters, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const programsData = [
    { college_id: collegeIds[0], name: 'Bachelor of Technology - Computer Science',     code: 'BTECH-CS', degree_type: 'Bachelor', duration_years: 4, total_semesters: 8, description: 'B.Tech in Computer Science and Engineering' },
    { college_id: collegeIds[0], name: 'Bachelor of Technology - Electronics',          code: 'BTECH-EC', degree_type: 'Bachelor', duration_years: 4, total_semesters: 8, description: 'B.Tech in Electronics and Communication' },
    { college_id: collegeIds[1], name: 'Bachelor of Business Administration',           code: 'BBA',      degree_type: 'Bachelor', duration_years: 3, total_semesters: 6, description: 'BBA - General Management' },
    { college_id: collegeIds[1], name: 'Master of Business Administration',             code: 'MBA',      degree_type: 'Master',   duration_years: 2, total_semesters: 4, description: 'MBA - Business Administration' },
    { college_id: collegeIds[2], name: 'Bachelor of Science - Physics',                 code: 'BSC-PHY',  degree_type: 'Bachelor', duration_years: 3, total_semesters: 6, description: 'B.Sc in Physics' },
    { college_id: collegeIds[2], name: 'Bachelor of Science - Chemistry',               code: 'BSC-CHEM', degree_type: 'Bachelor', duration_years: 3, total_semesters: 6, description: 'B.Sc in Chemistry' },
    { college_id: collegeIds[3], name: 'Bachelor of Arts - English Literature',         code: 'BA-ENG',   degree_type: 'Bachelor', duration_years: 3, total_semesters: 6, description: 'B.A in English Literature' }
  ];

  const programIds = [];
  for (const p of programsData) {
    const r = insertProgram.run(p.college_id, p.name, p.code, p.degree_type, p.duration_years, p.total_semesters, p.description);
    programIds.push(r.lastInsertRowid);
  }
  console.log(`Created ${programsData.length} programs`);

  // ─────────────────────────────────────────
  // 4. TEACHERS (5) — user_id 2..6
  // ─────────────────────────────────────────
  const insertTeacher = db.prepare(`
    INSERT INTO teachers (user_id, employee_id, full_name, email, phone, qualification, specialization, college_id, designation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const teachersData = [
    { user_id: userIds[1], employee_id: 'EMP001', full_name: 'Dr. Rajesh Kumar',  email: 'teacher1@srms.edu', phone: '9811000001', qualification: 'Ph.D Computer Science', specialization: 'Data Structures, Algorithms', college_id: collegeIds[0], designation: 'Associate Professor' },
    { user_id: userIds[2], employee_id: 'EMP002', full_name: 'Prof. Sunita Sharma',email: 'teacher2@srms.edu', phone: '9811000002', qualification: 'M.Tech Electronics',  specialization: 'Digital Electronics, VLSI',   college_id: collegeIds[0], designation: 'Assistant Professor' },
    { user_id: userIds[3], employee_id: 'EMP003', full_name: 'Dr. Amit Verma',    email: 'teacher3@srms.edu', phone: '9811000003', qualification: 'Ph.D Management',      specialization: 'Marketing, HR Management',    college_id: collegeIds[1], designation: 'Professor' },
    { user_id: userIds[4], employee_id: 'EMP004', full_name: 'Prof. Priya Mehta', email: 'teacher4@srms.edu', phone: '9811000004', qualification: 'M.Sc Physics',         specialization: 'Quantum Mechanics, Optics',   college_id: collegeIds[2], designation: 'Assistant Professor' },
    { user_id: userIds[5], employee_id: 'EMP005', full_name: 'Dr. Vikram Singh',  email: 'teacher5@srms.edu', phone: '9811000005', qualification: 'Ph.D English',          specialization: 'British Literature, Linguistics', college_id: collegeIds[3], designation: 'Associate Professor' }
  ];

  const teacherIds = [];
  for (const t of teachersData) {
    const r = insertTeacher.run(t.user_id, t.employee_id, t.full_name, t.email, t.phone, t.qualification, t.specialization, t.college_id, t.designation);
    teacherIds.push(r.lastInsertRowid);
  }
  console.log(`Created ${teachersData.length} teachers`);

  // ─────────────────────────────────────────
  // 5. SUBJECTS (19)
  //    BTECH-CS: sem1→CS101-104, sem2→CS201-204, sem3→CS301-303
  //    BBA:      sem1→BBA101-103, sem2→BBA201-202
  //    BSC-PHY:  sem1→PHY101-103
  // ─────────────────────────────────────────
  const insertSubject = db.prepare(`
    INSERT INTO subjects (program_id, teacher_id, name, code, semester, credit_hours, max_marks, pass_marks, subject_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // programIds[0] = BTECH-CS, programIds[2] = BBA, programIds[4] = BSC-PHY
  const subjectsData = [
    // BTECH-CS Semester 1
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Introduction to Programming',       code: 'CS101', semester: 1, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Mathematics I',                     code: 'CS102', semester: 1, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[1], name: 'Digital Logic Design',              code: 'CS103', semester: 1, credit_hours: 3, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Programming Lab',                   code: 'CS104', semester: 1, credit_hours: 2, max_marks:  50, pass_marks: 20, subject_type: 'Practical' },
    // BTECH-CS Semester 2
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Data Structures',                   code: 'CS201', semester: 2, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Mathematics II',                    code: 'CS202', semester: 2, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[1], name: 'Computer Architecture',             code: 'CS203', semester: 2, credit_hours: 3, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Data Structures Lab',               code: 'CS204', semester: 2, credit_hours: 2, max_marks:  50, pass_marks: 20, subject_type: 'Practical' },
    // BTECH-CS Semester 3
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Operating Systems',                 code: 'CS301', semester: 3, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'Database Management Systems',       code: 'CS302', semester: 3, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[0], teacher_id: teacherIds[0], name: 'DBMS Lab',                          code: 'CS303', semester: 3, credit_hours: 2, max_marks:  50, pass_marks: 20, subject_type: 'Practical' },
    // BBA Semester 1
    { program_id: programIds[2], teacher_id: teacherIds[2], name: 'Principles of Management',          code: 'BBA101', semester: 1, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[2], teacher_id: teacherIds[2], name: 'Business Economics',                code: 'BBA102', semester: 1, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[2], teacher_id: teacherIds[2], name: 'Financial Accounting',              code: 'BBA103', semester: 1, credit_hours: 3, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    // BBA Semester 2
    { program_id: programIds[2], teacher_id: teacherIds[2], name: 'Marketing Management',              code: 'BBA201', semester: 2, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[2], teacher_id: teacherIds[2], name: 'Human Resource Management',        code: 'BBA202', semester: 2, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    // BSC-PHY Semester 1
    { program_id: programIds[4], teacher_id: teacherIds[3], name: 'Mechanics and Properties of Matter', code: 'PHY101', semester: 1, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[4], teacher_id: teacherIds[3], name: 'Waves and Optics',                  code: 'PHY102', semester: 1, credit_hours: 4, max_marks: 100, pass_marks: 40, subject_type: 'Theory' },
    { program_id: programIds[4], teacher_id: teacherIds[3], name: 'Physics Lab I',                     code: 'PHY103', semester: 1, credit_hours: 2, max_marks:  50, pass_marks: 20, subject_type: 'Practical' }
  ];

  const subjectIds = [];
  for (const s of subjectsData) {
    const r = insertSubject.run(s.program_id, s.teacher_id, s.name, s.code, s.semester, s.credit_hours, s.max_marks, s.pass_marks, s.subject_type);
    subjectIds.push(r.lastInsertRowid);
  }
  console.log(`Created ${subjectsData.length} subjects`);

  // ─────────────────────────────────────────
  // 6. STUDENTS (18)
  // ─────────────────────────────────────────
  const insertStudent = db.prepare(`
    INSERT INTO students (enrollment_no, full_name, email, phone, date_of_birth, gender, college_id, program_id, admission_year, current_semester, batch, guardian_name, guardian_phone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 8 BTECH-CS, 4 BBA, 3 BSC-PHY, 2 BTECH-EC, 1 BA-ENG
  const studentsData = [
    // BTECH-CS (program index 0, college index 0)
    { enrollment_no: 'CU2021CS001', full_name: 'Aarav Sharma',    email: 'aarav.sharma@student.srms.edu',   phone: '9900000001', dob: '2002-05-14', gender: 'Male',   college_id: collegeIds[0], program_id: programIds[0], year: 2021, sem: 3, batch: '2021-25', guardian: 'Ramesh Sharma',   gphone: '9900100001' },
    { enrollment_no: 'CU2021CS002', full_name: 'Priya Patel',     email: 'priya.patel@student.srms.edu',    phone: '9900000002', dob: '2002-08-22', gender: 'Female', college_id: collegeIds[0], program_id: programIds[0], year: 2021, sem: 3, batch: '2021-25', guardian: 'Suresh Patel',    gphone: '9900100002' },
    { enrollment_no: 'CU2021CS003', full_name: 'Rohan Gupta',     email: 'rohan.gupta@student.srms.edu',    phone: '9900000003', dob: '2001-11-03', gender: 'Male',   college_id: collegeIds[0], program_id: programIds[0], year: 2021, sem: 3, batch: '2021-25', guardian: 'Anil Gupta',      gphone: '9900100003' },
    { enrollment_no: 'CU2021CS004', full_name: 'Ananya Singh',    email: 'ananya.singh@student.srms.edu',   phone: '9900000004', dob: '2002-03-17', gender: 'Female', college_id: collegeIds[0], program_id: programIds[0], year: 2021, sem: 3, batch: '2021-25', guardian: 'Rajiv Singh',     gphone: '9900100004' },
    { enrollment_no: 'CU2021CS005', full_name: 'Karan Mehta',     email: 'karan.mehta@student.srms.edu',    phone: '9900000005', dob: '2001-07-29', gender: 'Male',   college_id: collegeIds[0], program_id: programIds[0], year: 2021, sem: 3, batch: '2021-25', guardian: 'Vijay Mehta',     gphone: '9900100005' },
    { enrollment_no: 'CU2022CS001', full_name: 'Ishaan Verma',    email: 'ishaan.verma@student.srms.edu',   phone: '9900000006', dob: '2003-02-11', gender: 'Male',   college_id: collegeIds[0], program_id: programIds[0], year: 2022, sem: 1, batch: '2022-26', guardian: 'Deepak Verma',    gphone: '9900100006' },
    { enrollment_no: 'CU2022CS002', full_name: 'Sneha Joshi',     email: 'sneha.joshi@student.srms.edu',    phone: '9900000007', dob: '2003-06-04', gender: 'Female', college_id: collegeIds[0], program_id: programIds[0], year: 2022, sem: 1, batch: '2022-26', guardian: 'Harish Joshi',    gphone: '9900100007' },
    { enrollment_no: 'CU2022CS003', full_name: 'Dev Kapoor',      email: 'dev.kapoor@student.srms.edu',     phone: '9900000008', dob: '2003-09-20', gender: 'Male',   college_id: collegeIds[0], program_id: programIds[0], year: 2022, sem: 1, batch: '2022-26', guardian: 'Mukesh Kapoor',   gphone: '9900100008' },
    // BBA (program index 2, college index 1)
    { enrollment_no: 'CU2022BA001', full_name: 'Riya Agarwal',    email: 'riya.agarwal@student.srms.edu',   phone: '9900000009', dob: '2002-12-01', gender: 'Female', college_id: collegeIds[1], program_id: programIds[2], year: 2022, sem: 2, batch: '2022-25', guardian: 'Pankaj Agarwal',  gphone: '9900100009' },
    { enrollment_no: 'CU2022BA002', full_name: 'Arjun Nair',      email: 'arjun.nair@student.srms.edu',     phone: '9900000010', dob: '2003-04-15', gender: 'Male',   college_id: collegeIds[1], program_id: programIds[2], year: 2022, sem: 2, batch: '2022-25', guardian: 'Sreekumar Nair',  gphone: '9900100010' },
    { enrollment_no: 'CU2022BA003', full_name: 'Nisha Kumar',     email: 'nisha.kumar@student.srms.edu',    phone: '9900000011', dob: '2002-10-08', gender: 'Female', college_id: collegeIds[1], program_id: programIds[2], year: 2022, sem: 2, batch: '2022-25', guardian: 'Sunil Kumar',     gphone: '9900100011' },
    { enrollment_no: 'CU2023BA001', full_name: 'Siddharth Rao',   email: 'siddharth.rao@student.srms.edu',  phone: '9900000012', dob: '2003-01-25', gender: 'Male',   college_id: collegeIds[1], program_id: programIds[2], year: 2023, sem: 1, batch: '2023-26', guardian: 'Venkat Rao',      gphone: '9900100012' },
    // BSC-PHY (program index 4, college index 2)
    { enrollment_no: 'CU2022PH001', full_name: 'Meera Iyer',      email: 'meera.iyer@student.srms.edu',     phone: '9900000013', dob: '2002-07-18', gender: 'Female', college_id: collegeIds[2], program_id: programIds[4], year: 2022, sem: 1, batch: '2022-25', guardian: 'Subramanian Iyer', gphone: '9900100013' },
    { enrollment_no: 'CU2022PH002', full_name: 'Vivek Tiwari',    email: 'vivek.tiwari@student.srms.edu',   phone: '9900000014', dob: '2002-03-30', gender: 'Male',   college_id: collegeIds[2], program_id: programIds[4], year: 2022, sem: 1, batch: '2022-25', guardian: 'Dinesh Tiwari',   gphone: '9900100014' },
    { enrollment_no: 'CU2022PH003', full_name: 'Kavya Reddy',     email: 'kavya.reddy@student.srms.edu',    phone: '9900000015', dob: '2003-05-07', gender: 'Female', college_id: collegeIds[2], program_id: programIds[4], year: 2022, sem: 1, batch: '2022-25', guardian: 'Ranga Reddy',     gphone: '9900100015' },
    // BTECH-EC (program index 1, college index 0)
    { enrollment_no: 'CU2022EC001', full_name: 'Harsh Bhatia',    email: 'harsh.bhatia@student.srms.edu',   phone: '9900000016', dob: '2002-09-14', gender: 'Male',   college_id: collegeIds[0], program_id: programIds[1], year: 2022, sem: 1, batch: '2022-26', guardian: 'Satish Bhatia',   gphone: '9900100016' },
    { enrollment_no: 'CU2022EC002', full_name: 'Pooja Mishra',    email: 'pooja.mishra@student.srms.edu',   phone: '9900000017', dob: '2003-11-22', gender: 'Female', college_id: collegeIds[0], program_id: programIds[1], year: 2022, sem: 1, batch: '2022-26', guardian: 'Rajendra Mishra', gphone: '9900100017' },
    // BA-ENG (program index 6, college index 3)
    { enrollment_no: 'CU2022AE001', full_name: 'Tanya Saxena',    email: 'tanya.saxena@student.srms.edu',   phone: '9900000018', dob: '2002-06-16', gender: 'Female', college_id: collegeIds[3], program_id: programIds[6], year: 2022, sem: 1, batch: '2022-25', guardian: 'Alok Saxena',     gphone: '9900100018' }
  ];

  const studentIds = [];
  for (const s of studentsData) {
    const r = insertStudent.run(
      s.enrollment_no, s.full_name, s.email, s.phone, s.dob, s.gender,
      s.college_id, s.program_id, s.year, s.sem, s.batch,
      s.guardian, s.gphone
    );
    studentIds.push(r.lastInsertRowid);
  }
  console.log(`Created ${studentsData.length} students`);

  // ─────────────────────────────────────────
  // 7. RESULTS (~90)
  // ─────────────────────────────────────────
  const insertResult = db.prepare(`
    INSERT INTO results (student_id, subject_id, academic_year, semester, marks_obtained, max_marks, grade, grade_points, status, entered_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Helper: generate a result row
  function mkResult(studentId, subjectId, semester, marksObtained, maxMarks, academicYear) {
    const { grade, grade_points } = calcGrade(marksObtained, maxMarks);
    const status = marksObtained >= maxMarks * 0.4 ? 'Pass' : 'Fail';
    return { studentId, subjectId, semester, marksObtained, maxMarks, grade, grade_points, status, academicYear };
  }

  const results = [];

  // BTECH-CS 2021 batch (students 0-4, sem3 but also have sem1 and sem2 results)
  // subjectIds layout:
  //  0-3: CS sem1 (CS101-CS104)
  //  4-7: CS sem2 (CS201-CS204)
  //  8-10: CS sem3 (CS301-CS303)
  //  11-13: BBA sem1 (BBA101-103)
  //  14-15: BBA sem2 (BBA201-202)
  //  16-18: BSC-PHY sem1 (PHY101-103)

  const cs2021Marks = [
    // student 0
    [82, 76, 68, 44, 88, 79, 72, 46, 91, 85, 48],
    // student 1
    [91, 88, 83, 48, 94, 90, 87, 49, 96, 92, 49],
    // student 2
    [55, 60, 48, 28, 62, 58, 52, 30, 70, 65, 36],
    // student 3
    [74, 70, 65, 38, 78, 73, 68, 40, 80, 76, 43],
    // student 4
    [35, 42, 38, 20, 48, 44, 40, 24, 52, 50, 28]
  ];

  for (let si = 0; si < 5; si++) {
    const marks = cs2021Marks[si];
    // Sem1 subjects (indices 0-3)
    for (let sj = 0; sj < 4; sj++) {
      const maxM = sj === 3 ? 50 : 100;
      const m = sj === 3 ? Math.round(marks[sj] * 0.5) : marks[sj];
      results.push(mkResult(studentIds[si], subjectIds[sj], 1, m, maxM, '2021-22'));
    }
    // Sem2 subjects (indices 4-7)
    for (let sj = 0; sj < 4; sj++) {
      const maxM = sj === 3 ? 50 : 100;
      const m = sj === 3 ? Math.round(marks[sj + 4] * 0.5) : marks[sj + 4];
      results.push(mkResult(studentIds[si], subjectIds[sj + 4], 2, m, maxM, '2022-23'));
    }
    // Sem3 subjects (indices 8-10)
    for (let sj = 0; sj < 3; sj++) {
      const maxM = sj === 2 ? 50 : 100;
      const m = sj === 2 ? Math.round(marks[sj + 8] * 0.5) : marks[sj + 8];
      results.push(mkResult(studentIds[si], subjectIds[sj + 8], 3, m, maxM, '2022-23'));
    }
  }

  // BTECH-CS 2022 batch (students 5-7, only sem1 results)
  const cs2022Marks = [
    [78, 82, 70, 42, null, null, null, null, null, null, null],
    [88, 85, 79, 46, null, null, null, null, null, null, null],
    [62, 55, 58, 30, null, null, null, null, null, null, null]
  ];
  for (let si = 0; si < 3; si++) {
    const marks = cs2022Marks[si];
    for (let sj = 0; sj < 4; sj++) {
      const maxM = sj === 3 ? 50 : 100;
      const m = sj === 3 ? Math.round(marks[sj] * 0.5) : marks[sj];
      results.push(mkResult(studentIds[5 + si], subjectIds[sj], 1, m, maxM, '2022-23'));
    }
  }

  // BBA sem1 (students 8-11) and sem2 (students 8-10)
  const bbaSem1Marks = [
    [80, 74, 68],
    [92, 88, 85],
    [60, 55, 62],
    [71, 78, 66]
  ];
  const bbaSem2Marks = [
    [83, 76],
    [90, 94],
    [65, 58]
  ];

  for (let si = 0; si < 4; si++) {
    // sem1
    for (let sj = 0; sj < 3; sj++) {
      results.push(mkResult(studentIds[8 + si], subjectIds[11 + sj], 1, bbaSem1Marks[si][sj], 100, '2022-23'));
    }
  }
  for (let si = 0; si < 3; si++) {
    // sem2 (students 8-10 only)
    for (let sj = 0; sj < 2; sj++) {
      results.push(mkResult(studentIds[8 + si], subjectIds[14 + sj], 2, bbaSem2Marks[si][sj], 100, '2022-23'));
    }
  }

  // BSC-PHY sem1 (students 12-14)
  const phySem1Marks = [
    [77, 80, 38],
    [85, 88, 44],
    [55, 62, 30]
  ];
  for (let si = 0; si < 3; si++) {
    for (let sj = 0; sj < 3; sj++) {
      const maxM = sj === 2 ? 50 : 100;
      const m = sj === 2 ? phySem1Marks[si][sj] : phySem1Marks[si][sj];
      results.push(mkResult(studentIds[12 + si], subjectIds[16 + sj], 1, m, maxM, '2022-23'));
    }
  }

  let resultCount = 0;
  for (const r of results) {
    insertResult.run(
      r.studentId, r.subjectId, r.academicYear, r.semester,
      r.marksObtained, r.maxMarks, r.grade, r.grade_points, r.status,
      userIds[0]
    );
    resultCount++;
  }
  console.log(`Created ${resultCount} results`);

  console.log('\nDatabase seeded successfully!');
  console.log('\nDefault credentials:');
  console.log('  Admin:    username=admin,    password=admin123');
  console.log('  Teacher:  username=teacher1, password=teacher123');
  console.log('  Staff:    username=staff1,   password=staff123');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
