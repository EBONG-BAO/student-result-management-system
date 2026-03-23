const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

let db;

function getDb() {
  if (!db) {
    const dbPath = path.resolve(process.env.DB_PATH || './database.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

function initializeDatabase() {
  const database = getDb();

  database.exec(`
    -- Users (admin, teacher, staff)
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'staff' CHECK(role IN ('admin','teacher','staff')),
      full_name TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Colleges / Departments
    CREATE TABLE IF NOT EXISTS colleges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      description TEXT,
      dean TEXT,
      email TEXT,
      phone TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Degree Programs
    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      degree_type TEXT NOT NULL CHECK(degree_type IN ('Certificate','Diploma','Bachelor','Master','PhD')),
      duration_years INTEGER NOT NULL DEFAULT 4,
      total_semesters INTEGER NOT NULL DEFAULT 8,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Teachers / Faculty
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      employee_id TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      qualification TEXT,
      specialization TEXT,
      college_id INTEGER REFERENCES colleges(id) ON DELETE SET NULL,
      designation TEXT DEFAULT 'Lecturer',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Subjects / Courses
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
      teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      code TEXT UNIQUE NOT NULL,
      semester INTEGER NOT NULL,
      credit_hours INTEGER NOT NULL DEFAULT 3,
      max_marks INTEGER NOT NULL DEFAULT 100,
      pass_marks INTEGER NOT NULL DEFAULT 40,
      subject_type TEXT DEFAULT 'Theory' CHECK(subject_type IN ('Theory','Practical','Project','Elective')),
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Students
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      enrollment_no TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      date_of_birth TEXT,
      gender TEXT CHECK(gender IN ('Male','Female','Other')),
      address TEXT,
      college_id INTEGER NOT NULL REFERENCES colleges(id),
      program_id INTEGER NOT NULL REFERENCES programs(id),
      admission_year INTEGER NOT NULL,
      current_semester INTEGER NOT NULL DEFAULT 1,
      batch TEXT,
      guardian_name TEXT,
      guardian_phone TEXT,
      photo_url TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Results / Marks
    CREATE TABLE IF NOT EXISTS results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      academic_year TEXT NOT NULL,
      semester INTEGER NOT NULL,
      marks_obtained REAL NOT NULL DEFAULT 0,
      max_marks INTEGER NOT NULL DEFAULT 100,
      grade TEXT,
      grade_points REAL,
      status TEXT DEFAULT 'Pass' CHECK(status IN ('Pass','Fail','Absent','Withheld')),
      remarks TEXT,
      entered_by INTEGER REFERENCES users(id),
      entered_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(student_id, subject_id, academic_year)
    );

    -- Audit Log
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id),
      action TEXT NOT NULL,
      entity_type TEXT,
      entity_id INTEGER,
      details TEXT,
      ip_address TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_students_enrollment ON students(enrollment_no);
    CREATE INDEX IF NOT EXISTS idx_students_college ON students(college_id);
    CREATE INDEX IF NOT EXISTS idx_students_program ON students(program_id);
    CREATE INDEX IF NOT EXISTS idx_subjects_program ON subjects(program_id);
    CREATE INDEX IF NOT EXISTS idx_subjects_semester ON subjects(semester);
    CREATE INDEX IF NOT EXISTS idx_results_student ON results(student_id);
    CREATE INDEX IF NOT EXISTS idx_results_subject ON results(subject_id);
    CREATE INDEX IF NOT EXISTS idx_results_year ON results(academic_year);
    CREATE INDEX IF NOT EXISTS idx_teachers_college ON teachers(college_id);
    CREATE INDEX IF NOT EXISTS idx_programs_college ON programs(college_id);
  `);

  console.log('Database initialized successfully');
  return database;
}

module.exports = { getDb, initializeDatabase };
