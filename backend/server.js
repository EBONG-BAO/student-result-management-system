require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const { initializeDatabase } = require('./config/database');
const { verifyToken } = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes      = require('./routes/authRoutes');
const collegeRoutes   = require('./routes/collegeRoutes');
const programRoutes   = require('./routes/programRoutes');
const teacherRoutes   = require('./routes/teacherRoutes');
const subjectRoutes   = require('./routes/subjectRoutes');
const studentRoutes   = require('./routes/studentRoutes');
const resultRoutes    = require('./routes/resultRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const reportRoutes    = require('./routes/reportRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS
app.use(cors({ origin: '*' }));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check - public
app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      system: 'Student Result Management System (SRMS)',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
      environment: process.env.NODE_ENV || 'development'
    }
  });
});

// Auth routes - public (login does not require token)
app.use('/api/auth', authRoutes);

// Protected routes - require valid JWT
app.use('/api/colleges',  verifyToken, collegeRoutes);
app.use('/api/programs',  verifyToken, programRoutes);
app.use('/api/teachers',  verifyToken, teacherRoutes);
app.use('/api/subjects',  verifyToken, subjectRoutes);
app.use('/api/students',  verifyToken, studentRoutes);
app.use('/api/results',   verifyToken, resultRoutes);
app.use('/api/dashboard', verifyToken, dashboardRoutes);
app.use('/api/reports',   verifyToken, reportRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found.` });
});

// Global error handler - must be last
app.use(errorHandler);

// Initialize database then start server
initializeDatabase();

app.listen(PORT, () => {
  console.log(`Student Result Management System (SRMS) API running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
