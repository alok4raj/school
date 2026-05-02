const express = require('express');
const router = express.Router();
const { getStudents, getStudent, createStudent, updateStudent, deleteStudent } = require('./students.controller');
const { validateCreateStudent, validateUpdateStudent } = require('./students.validation');
const protect = require('../../middleware/auth');
const admin = require('../../middleware/admin');

// Public reads
router.get('/', getStudents);
router.get('/:id', getStudent);

// Admin-only writes
router.post('/', protect, admin, validateCreateStudent, createStudent);
router.put('/:id', protect, admin, validateUpdateStudent, updateStudent);
router.delete('/:id', protect, admin, deleteStudent);

module.exports = router;
