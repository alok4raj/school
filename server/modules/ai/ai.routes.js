// modules/ai/ai.routes.js
const express = require('express');
const router = express.Router();
const { chatWithSchool, generateSummary, naturalSearch, translateSchoolInfo } = require('./ai.controller');

// All AI routes are public but rate-limited by the global limiter
router.post('/chat', chatWithSchool);
router.post('/summary', generateSummary);
router.post('/search', naturalSearch);
router.post('/translate', translateSchoolInfo);

module.exports = router;
