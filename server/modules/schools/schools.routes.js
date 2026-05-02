const express = require('express');
const router = express.Router();
const {
  getSchools,
  getSchool,
  searchSchools,
  getNearbySchools,
  getStates,
  getDistricts,
  getBlocks,
  getAnalytics,
  createSchool,
  updateSchool
} = require('./schools.controller');
const { validateCreateSchool, validateUpdateSchool } = require('./schools.validation');
const protect = require('../../middleware/auth');
const admin = require('../../middleware/admin');

// Public routes (no auth)
router.get('/', getSchools);
router.get('/search', searchSchools);
router.get('/nearby', getNearbySchools);
router.get('/states', getStates);
router.get('/districts', getDistricts);
router.get('/blocks', getBlocks);
router.get('/analytics', getAnalytics);

// This must be after all named routes to avoid id conflict
router.get('/:id', getSchool);

// Admin-only routes
router.post('/', protect, admin, validateCreateSchool, createSchool);
router.put('/:id', protect, admin, validateUpdateSchool, updateSchool);

module.exports = router;
