const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 inches

const leftLogo  = fs.readFileSync(path.join(__dirname, '../../left_logo.png')).toString('base64');
const rightLogo = fs.readFileSync(path.join(__dirname, '../../right_logo.png')).toString('base64');

function addLogos(slide) {
  slide.addImage({ data: 'image/png;base64,' + leftLogo,  x: 0.1,  y: 0.05, w: 1.5, h: 0.5 });
  slide.addImage({ data: 'image/png;base64,' + rightLogo, x: 11.7, y: 0.05, w: 1.4, h: 0.5 });
}

// ─── Slide 1: Title ───────────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('Student Result Management System', {
    x: 0.5, y: 2.3, w: 12.33, h: 0.9,
    align: 'center', fontSize: 40, bold: true, color: 'FFFFFF'
  });
  slide.addText('A Full-Stack Academic Result & Grade Management Platform', {
    x: 0.5, y: 3.3, w: 12.33, h: 0.5,
    align: 'center', fontSize: 18, color: '94a3b8'
  });
  slide.addText('Chandigarh University  |  Computer Science Department  |  Academic Year 2024–2025', {
    x: 0.5, y: 6.5, w: 12.33, h: 0.4,
    align: 'center', fontSize: 14, color: '94a3b8'
  });
}

// ─── Slide 2: Introduction ────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: 'f8faff' };
  addLogos(slide);
  slide.addText('Introduction', {
    x: 0.5, y: 0.8, w: 7, h: 0.6,
    fontSize: 36, bold: true, color: '1e3a5f'
  });
  slide.addText(
    'The Student Result Management System (SRMS) is a full-stack web application that digitizes academic result management for colleges and universities.\n\nIt replaces manual mark-entry registers and paper-based grade calculation with a centralized, role-based digital platform accessible to Admins, Teachers, and Staff.\n\nKey capabilities: student registration into degree programs, subject-wise marks entry, automated grade & SGPA/CGPA calculation, and transcript generation.',
    { x: 0.5, y: 1.8, w: 6.3, h: 4.0, fontSize: 13, color: '334155', valign: 'top' }
  );
  slide.addText(
    'System at a Glance\n\n\uD83C\uDFEB 4 Colleges\n\uD83D\uDCDA 7 Degree Programs\n\uD83D\uDCDD 19 Subjects\n\uD83D\uDC68\u200D\uD83C\uDFEB 5 Teachers\n\uD83D\uDC65 18 Students\n\uD83D\uDCCA 94 Results Recorded\n\uD83D\uDD12 JWT Secured\n\u2705 89.36% Pass Rate',
    {
      x: 7.2, y: 1.5, w: 5.5, h: 4.8,
      fontSize: 14, color: '1e3a5f', valign: 'top',
      fill: { color: 'e8f0fe' },
      line: { color: '1e3a8a', width: 1 },
      inset: 0.2
    }
  );
}

// ─── Slide 3: Problem Statement ───────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('Problem Statement', {
    x: 0.5, y: 0.8, w: 12, h: 0.6,
    align: 'center', fontSize: 36, bold: true, color: 'FFFFFF'
  });
  slide.addText('Manual result management is failing students and institutions', {
    x: 0.5, y: 1.4, w: 12, h: 0.4,
    align: 'center', fontSize: 16, color: '94a3b8'
  });
  const problems = [
    '\uD83D\uDCCB Manual Mark-Entry Errors — Marks written in registers are prone to calculation mistakes and data loss',
    '\uD83D\uDCCA No Centralized Grade Calculation — Teachers compute grades individually with no consistent scale',
    '\uD83D\uDCC4 Slow Transcript Generation — Students wait weeks for printed transcripts; no digital access',
    '\uD83D\uDCB0 No Pass/Fail Analytics — No instant visibility into class performance or subject-wise pass rates',
    '\uD83D\uDDD2\uFE0F Paper Records Only — Registers lost/damaged, no search, no backup, no audit trail'
  ];
  problems.forEach((text, i) => {
    slide.addText(text, {
      x: 0.7, y: 2.1 + i * 0.88, w: 11.9, h: 0.75,
      fontSize: 13, color: 'e2e8f0',
      fill: { color: '1e3a8a' },
      line: { color: '3b82f6', width: 1 },
      inset: 0.15
    });
  });
}

// ─── Slide 4: Objectives ──────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: 'f8faff' };
  addLogos(slide);
  slide.addText('Project Objectives', {
    x: 0.5, y: 0.8, w: 12, h: 0.6,
    fontSize: 36, bold: true, color: '1e3a5f'
  });
  const objs = [
    '1. Digitize student registration into colleges and degree programs',
    '2. Enable subject-wise marks entry by teachers with auto grade calculation',
    '3. Generate semester-wise transcripts with SGPA and CGPA',
    '4. Provide role-based access for Admin, Teacher, and Staff',
    '5. Offer real-time dashboard analytics (pass rate, top students, college stats)',
    '6. Support bulk marks entry for entire classes efficiently'
  ];
  slide.addText(objs.map(t => ({ text: t + '\n', options: { fontSize: 12, color: '1e293b' } })), {
    x: 0.5, y: 1.8, w: 6.2, h: 4.5, valign: 'top'
  });
  const tableRows = [
    [
      { text: 'Metric',       options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } },
      { text: 'Target',       options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } },
      { text: 'Status',       options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } }
    ],
    ['API Response',  '<200ms',   '\u2705 Met'],
    ['User Roles',    '3',        '\u2705 Met'],
    ['Pages Built',   '13',       '\u2705 Met'],
    ['DB Tables',     '7',        '\u2705 Met'],
    ['Test Cases',    '15',       '\u2705 All Pass']
  ];
  slide.addTable(tableRows, {
    x: 7, y: 1.8, w: 5.8, h: 3.5,
    fontSize: 12,
    border: { type: 'solid', color: 'cbd5e1', pt: 1 },
    align: 'center'
  });
}

// ─── Slide 5: System Architecture ────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('System Architecture', {
    x: 0.5, y: 0.8, w: 12, h: 0.6,
    align: 'center', fontSize: 36, bold: true, color: 'FFFFFF'
  });
  slide.addText('3-Tier Web Application Architecture', {
    x: 0.5, y: 1.4, w: 12, h: 0.4,
    align: 'center', fontSize: 16, color: '94a3b8'
  });
  slide.addText('PRESENTATION TIER\nHTML5 + Tailwind CSS (CDN)  |  13 Pages  |  Inline JS  |  Chart.js\nFrontend Server: port 8080', {
    x: 2, y: 2.0, w: 9, h: 1.2,
    align: 'center', fontSize: 14, bold: true, color: '1e293b',
    fill: { color: 'bfdbfe' }
  });
  slide.addText('\u2193  HTTP/REST (JSON) + JWT Bearer Token', {
    x: 2, y: 3.25, w: 9, h: 0.4,
    align: 'center', fontSize: 12, color: 'f97316'
  });
  slide.addText('APPLICATION TIER\nNode.js 20 + Express.js 4  |  9 Route Groups  |  JWT Middleware  |  Helmet  |  CORS\nAPI Server: port 3000', {
    x: 2, y: 3.7, w: 9, h: 1.2,
    align: 'center', fontSize: 14, bold: true, color: 'FFFFFF',
    fill: { color: '1d4ed8' }
  });
  slide.addText('\u2193  SQL Queries via better-sqlite3 (WAL mode)', {
    x: 2, y: 4.95, w: 9, h: 0.4,
    align: 'center', fontSize: 12, color: 'f97316'
  });
  slide.addText('DATA TIER\nSQLite 3  |  7 Tables  |  WAL Mode  |  FK Enforcement  |  10+ Indexes', {
    x: 2, y: 5.4, w: 9, h: 1.2,
    align: 'center', fontSize: 14, bold: true, color: 'FFFFFF',
    fill: { color: '166534' }
  });
}

// ─── Slide 6: ER Diagram ──────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('Entity Relationship Diagram', {
    x: 0.5, y: 0.8, w: 12, h: 0.6,
    align: 'center', fontSize: 36, bold: true, color: 'FFFFFF'
  });
  slide.addText('7 tables — colleges → programs → subjects → results ← students', {
    x: 0.5, y: 1.4, w: 12, h: 0.4,
    align: 'center', fontSize: 14, color: '94a3b8'
  });
  const entities = [
    { name: 'users',    fields: 'id (PK)\nusername\nrole\npassword',          x: 5.3, y: 1.85, color: '7c3aed' },
    { name: 'colleges', fields: 'id (PK)\ncode\nname\ndean',                  x: 0.3, y: 1.85, color: '1e3a8a' },
    { name: 'programs', fields: 'id (PK)\ncollege_id (FK)\ncode\ndegree_type', x: 0.3, y: 3.5,  color: '0891b2' },
    { name: 'teachers', fields: 'id (PK)\nemployee_id\ncollege_id (FK)\nemail', x: 9.8, y: 1.85, color: 'b45309' },
    { name: 'subjects', fields: 'id (PK)\nprogram_id (FK)\nteacher_id (FK)\nsemester', x: 5.3, y: 3.5, color: '166534' },
    { name: 'students', fields: 'id (PK)\nenrollment_no\ncollege_id (FK)\nprogram_id (FK)', x: 0.3, y: 5.2, color: '9f1239' },
    { name: 'results',  fields: 'id (PK)\nstudent_id (FK)\nsubject_id (FK)\nmarks / grade', x: 5.3, y: 5.2, color: 'dc2626' },
  ];
  entities.forEach(e => {
    slide.addText(e.name.toUpperCase() + '\n────────\n' + e.fields, {
      x: e.x, y: e.y, w: 2.8, h: 1.35,
      fontSize: 9.5, color: 'FFFFFF',
      fill: { color: e.color },
      line: { color: '60a5fa', width: 1 },
      align: 'center', valign: 'middle',
      inset: 0.1
    });
  });
}

// ─── Slide 7: Modules ─────────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: 'f8faff' };
  addLogos(slide);
  slide.addText('System Modules', {
    x: 0.5, y: 0.7, w: 12, h: 0.55,
    fontSize: 36, bold: true, color: '1e3a5f'
  });
  slide.addText('\uD83D\uDC51 Admin Module', {
    x: 0.5, y: 1.4, w: 5.8, h: 0.4,
    fontSize: 20, bold: true, color: '1e3a8a'
  });
  const adminItems = [
    '\u2705 Manage Colleges and Degree Programs (CRUD)',
    '\u2705 Register students into programs with enrollment numbers',
    '\u2705 Manage Teachers/Faculty profiles',
    '\u2705 Manage Subjects with teacher assignment',
    '\u2705 View all results, reports, and transcripts',
    '\u2705 User management and system settings',
    '\u2705 Full analytics dashboard with Chart.js',
    '\u2705 Generate PDF reports and CSV exports'
  ];
  slide.addText(adminItems.join('\n'), {
    x: 0.5, y: 1.9, w: 5.8, h: 3.4, fontSize: 12, color: '1e293b', valign: 'top'
  });
  slide.addText('\uD83D\uDC68\u200D\uD83C\uDFEB Teacher Module', {
    x: 7, y: 1.4, w: 5.8, h: 0.4,
    fontSize: 20, bold: true, color: 'ea580c'
  });
  const teacherItems = [
    '\u2705 Enter and update marks for assigned subjects',
    '\u2705 Bulk marks entry for entire class at once',
    '\u2705 Live grade preview while entering marks',
    '\u2705 View class performance statistics',
    '\u2705 Generate class result sheets',
    '\u2705 View student transcripts'
  ];
  slide.addText(teacherItems.join('\n'), {
    x: 7, y: 1.9, w: 5.8, h: 3.0, fontSize: 12, color: '1e293b', valign: 'top'
  });
  const roleTable = [
    [
      { text: 'Feature',          options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } },
      { text: 'Admin',            options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } },
      { text: 'Teacher',          options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } },
      { text: 'Staff',            options: { bold: true, color: 'FFFFFF', fill: '1e3a5f' } }
    ],
    ['Manage Colleges/Programs', '\u2705', '\u274C', '\u274C'],
    ['Register Students',        '\u2705', '\u274C', '\u274C'],
    ['Enter Marks',              '\u2705', '\u2705', '\u274C'],
    ['View Transcripts',         '\u2705', '\u2705', '\u2705'],
    ['System Settings',          '\u2705', '\u274C', '\u274C']
  ];
  slide.addTable(roleTable, {
    x: 1, y: 5.4, w: 11.5, h: 1.8,
    fontSize: 11, align: 'center',
    border: { type: 'solid', color: 'cbd5e1', pt: 1 }
  });
}

// ─── Slide 8: Technologies ────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('Technologies Used', {
    x: 0.5, y: 0.8, w: 12, h: 0.6,
    align: 'center', fontSize: 36, bold: true, color: 'FFFFFF'
  });
  slide.addText('Carefully chosen for simplicity, performance, and portability', {
    x: 0.5, y: 1.4, w: 12, h: 0.4,
    align: 'center', fontSize: 16, color: '94a3b8'
  });
  const techs = [
    { emoji: '\uD83D\uDFE2', name: 'Node.js v20',       desc: 'Server runtime\nEvent-driven I/O',         row: 0, col: 0 },
    { emoji: '\u26A1',        name: 'Express.js v4',     desc: 'REST API framework\nRoute handlers',       row: 0, col: 1 },
    { emoji: '\uD83D\uDDC4\uFE0F', name: 'SQLite 3',   desc: 'better-sqlite3 v11\nZero-config DB',         row: 0, col: 2 },
    { emoji: '\uD83D\uDD10', name: 'JWT Auth',          desc: 'jsonwebtoken\nRole-based access',           row: 0, col: 3 },
    { emoji: '\uD83C\uDFA8', name: 'Tailwind CSS',      desc: 'CDN — No build step\nUtility-first CSS',    row: 1, col: 0 },
    { emoji: '\uD83D\uDCCA', name: 'Chart.js',          desc: 'Dashboard charts\nLightweight',             row: 1, col: 1 },
    { emoji: '\uD83D\uDCCE', name: 'pptxgenjs',         desc: 'PPTX generation\nServer-side',              row: 1, col: 2 },
    { emoji: '\uD83D\uDDA8\uFE0F', name: 'Puppeteer',  desc: 'PDF generation\nHeadless Chrome',           row: 1, col: 3 }
  ];
  techs.forEach(t => {
    slide.addText(t.emoji + '  ' + t.name + '\n' + t.desc, {
      x: 0.3 + t.col * 3.2, y: 2.2 + t.row * 2.1, w: 2.9, h: 1.6,
      fontSize: 12, color: 'FFFFFF',
      fill: { color: '1e3a8a' },
      line: { color: '3b82f6', width: 1 },
      align: 'center', valign: 'middle', inset: 0.1
    });
  });
  slide.addText('Zero build tools — frontend opens directly in browser. Backend: npm install && node server.js', {
    x: 0.5, y: 6.3, w: 12, h: 0.4,
    align: 'center', fontSize: 11, color: '94a3b8'
  });
}

// ─── Slide 9: Implementation ──────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: 'f8faff' };
  addLogos(slide);
  slide.addText('Implementation Highlights', {
    x: 0.5, y: 0.7, w: 12, h: 0.55,
    fontSize: 36, bold: true, color: '1e3a5f'
  });
  const codeBoxes = [
    {
      title: 'Grade Calculation',
      code: 'function calcGrade(marks, max) {\n  const pct = (marks/max)*100;\n  if (pct >= 90) return {grade:"A+",pts:10};\n  if (pct >= 80) return {grade:"A", pts:9};\n  if (pct >= 70) return {grade:"B+",pts:8};\n  if (pct >= 60) return {grade:"B", pts:7};\n  if (pct >= 50) return {grade:"C+",pts:6};\n  if (pct >= 40) return {grade:"C", pts:5};\n  return {grade:"F", pts:0};\n}',
      x: 0.3
    },
    {
      title: 'SGPA Calculation',
      code: '// Semester Grade Point Average\nSELECT\n  SUM(grade_points * credit_hours)\n  / SUM(credit_hours)\n  AS sgpa\nFROM results r\nJOIN subjects s\n  ON r.subject_id = s.id\nWHERE r.student_id = ?\nAND r.semester = ?\nAND r.academic_year = ?',
      x: 4.6
    },
    {
      title: 'Bulk Insert (Transaction)',
      code: 'const insert = db.prepare(`\n  INSERT OR REPLACE INTO results\n  (student_id, subject_id,\n   marks_obtained, grade, ...)\n  VALUES (?,?,?,?,?,?,?,?,?,?)\n`);\nconst bulkInsert = db.transaction(\n  (rows) => rows.forEach(r =>\n    insert.run(...r)\n  )\n);\nbulkInsert(resultsArray);',
      x: 9.0
    }
  ];
  codeBoxes.forEach(box => {
    slide.addText(box.title + '\n\n' + box.code, {
      x: box.x, y: 1.4, w: 4.0, h: 3.2,
      fontSize: 9, color: 'e6edf3',
      fill: { color: '0d1117' },
      line: { color: '30363d', width: 1 },
      fontFace: 'Courier New',
      valign: 'top', inset: 0.15
    });
  });
  const stats = [
    { text: '\uD83D\uDCC1 Backend\n~27 Files\n9 Route Groups', x: 0.3 },
    { text: '\uD83D\uDCBB Frontend\n13 HTML Pages\nInline JS (no build)', x: 4.6 },
    { text: '\u2699\uFE0F Starts in\n< 5 Seconds\nnode server.js', x: 9.0 }
  ];
  stats.forEach(s => {
    slide.addText(s.text, {
      x: s.x, y: 4.8, w: 4.0, h: 1.4,
      fontSize: 14, bold: true, color: '1e3a5f',
      fill: { color: 'e0e7ff' },
      line: { color: '6366f1', width: 1 },
      align: 'center', valign: 'middle'
    });
  });
}

// ─── Slide 10: UI Showcase ────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('User Interface Showcase', {
    x: 0.5, y: 0.7, w: 12, h: 0.55,
    align: 'center', fontSize: 36, bold: true, color: 'FFFFFF'
  });
  const cards = [
    {
      text: '\uD83D\uDCCA Dashboard\nKPI Cards: 18 Students | 5 Teachers | 19 Subjects\n4 Colleges | 89.36% Pass Rate\nRecent results table with grade badges\nTop 5 students by average marks',
      x: 0.3, y: 1.6
    },
    {
      text: '\uD83D\uDC65 Students Module\nSearchable list by name or enrollment no.\nFilter by college and degree program\nView Profile → full transcript page\nRegister new student with program selector',
      x: 6.8, y: 1.6
    },
    {
      text: '\uD83D\uDCDD Results Entry\nSelect: Program → Semester → Subject → Year\nBulk marks entry for entire class\nLive grade badge preview as you type\nOne-click submit saves all records',
      x: 0.3, y: 4.4
    },
    {
      text: '\uD83C\uDF93 Student Transcript\nSemester-wise result table with SGPA\nOverall CGPA and pass/fail summary\nSubject code, marks/max, grade, credits\nPrint-ready — browser print button',
      x: 6.8, y: 4.4
    }
  ];
  cards.forEach(c => {
    slide.addText(c.text, {
      x: c.x, y: c.y, w: 6.0, h: 2.5,
      fontSize: 12, color: 'e2e8f0',
      fill: { color: '1e3a8a' },
      line: { color: '3b82f6', width: 1 },
      valign: 'top', inset: 0.2
    });
  });
}

// ─── Slide 11: Results & Statistics ──────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: 'f8faff' };
  addLogos(slide);
  slide.addText('Results & Achievements', {
    x: 0.5, y: 0.7, w: 12, h: 0.55,
    fontSize: 36, bold: true, color: '1e3a5f'
  });
  const metrics = [
    '\uD83C\uDFEB 4 Colleges in demo database',
    '\uD83D\uDCDA 7 Degree Programs (B.Tech, BBA, MBA, BSc, BA)',
    '\uD83D\uDCDD 19 Subjects across programs and semesters',
    '\uD83D\uDC68\u200D\uD83C\uDFEB 5 Teachers (faculty profiles)',
    '\uD83D\uDC65 18 Students registered',
    '\uD83D\uDCCA 94 Results recorded',
    '\u26A1 <100ms API response time',
    '\u2705 15/15 Test cases passed (100%)'
  ];
  slide.addText(metrics.join('\n'), {
    x: 0.5, y: 1.5, w: 5.5, h: 4.5, fontSize: 12, color: '1e293b', valign: 'top'
  });
  const objectives = [
    '\u2705 Student registration with enrollment numbers',
    '\u2705 College and program management (CRUD)',
    '\u2705 Subject-wise marks entry with grade auto-calc',
    '\u2705 Semester transcript with SGPA',
    '\u2705 CGPA calculation across all semesters',
    '\u2705 Bulk marks entry for entire class',
    '\u2705 Dashboard analytics with Chart.js',
    '\u2705 JWT role-based access (Admin/Teacher/Staff)'
  ];
  slide.addText(objectives.join('\n'), {
    x: 7, y: 1.5, w: 6, h: 4.5, fontSize: 12, color: '1e293b', valign: 'top'
  });
  slide.addText('Overall Pass Rate: 89.36%  |  Grade Scale: A+(10.0) A(9.0) B+(8.0) B(7.0) C+(6.0) C(5.0) F(0)', {
    x: 0.5, y: 6.1, w: 12.5, h: 0.6,
    fontSize: 12, color: '1e3a5f',
    fill: { color: 'e8f0fe' },
    line: { color: '1e3a8a', width: 1 },
    align: 'center', valign: 'middle',
    italic: true, inset: 0.15
  });
}

// ─── Slide 12: Conclusion ─────────────────────────────────────────────────────
{
  const slide = pptx.addSlide();
  slide.background = { fill: '0f2044' };
  addLogos(slide);
  slide.addText('Conclusion', {
    x: 0.5, y: 0.9, w: 12, h: 0.7,
    align: 'center', fontSize: 40, bold: true, color: 'FFFFFF'
  });
  const boxes = [
    {
      text: '\u2705 Mission Accomplished\nComplete full-stack SRMS with marks entry, grade calculation, transcript generation, and real-time analytics',
      x: 0.5
    },
    {
      text: '\uD83D\uDE80 Future Scope\nMobile app, email notifications for results, online exam integration, biometric attendance, parent portal',
      x: 4.8
    },
    {
      text: '\uD83C\uDF93 Learning Outcomes\nFull-stack development, REST API design, JWT security, SQLite modeling, academic domain knowledge',
      x: 9.1
    }
  ];
  boxes.forEach(b => {
    slide.addText(b.text, {
      x: b.x, y: 2.0, w: 3.8, h: 2.0,
      fontSize: 12, color: 'FFFFFF',
      fill: { color: '1e3a8a' },
      line: { color: '3b82f6', width: 1 },
      valign: 'top', inset: 0.15
    });
  });
  slide.addText('Thank You', {
    x: 0.5, y: 4.3, w: 12, h: 0.8,
    align: 'center', fontSize: 48, bold: true, color: 'FFFFFF'
  });
  slide.addText('Questions & Answers', {
    x: 0.5, y: 5.2, w: 12, h: 0.5,
    align: 'center', fontSize: 24, color: 'f97316'
  });
  slide.addText('Chandigarh University  |  Computer Science Department  |  2024–2025', {
    x: 0.5, y: 6.3, w: 12, h: 0.4,
    align: 'center', fontSize: 14, color: '94a3b8'
  });
}

// ─── Save ─────────────────────────────────────────────────────────────────────
pptx.writeFile({ fileName: path.join(__dirname, '../../presentation.pptx') })
  .then(() => console.log('presentation.pptx created successfully'))
  .catch(err => console.error(err));
