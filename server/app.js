const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  message: { success: false, message: 'Too many requests, please try again later' }
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// --- Route imports ---
const authRoutes = require('./modules/auth/auth.routes');
const schoolRoutes = require('./modules/schools/schools.routes');
const studentRoutes = require('./modules/students/students.routes');
const teacherRoutes = require('./modules/teachers/teachers.routes');
const aiRoutes = require('./modules/ai/ai.routes');

// --- Register routes ---
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/schools', schoolRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/teachers', teacherRoutes);
app.use('/api/v1/ai', aiRoutes);

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'India Schools API is running', timestamp: new Date().toISOString() });
});

// Global error handler (must be after routes)
app.use(errorHandler);

module.exports = app;
