const express = require('express');
const router = express.Router();
const { getTeachers, getTeacher, createTeacher, updateTeacher, deleteTeacher } = require('./teachers.controller');
const { validateCreateTeacher, validateUpdateTeacher } = require('./teachers.validation');
const protect = require('../../middleware/auth');
const admin = require('../../middleware/admin');

// Public reads
router.get('/', getTeachers);
router.get('/:id', getTeacher);

// Admin-only writes
router.post('/', protect, admin, validateCreateTeacher, createTeacher);
router.put('/:id', protect, admin, validateUpdateTeacher, updateTeacher);
router.delete('/:id', protect, admin, deleteTeacher);

module.exports = router;
