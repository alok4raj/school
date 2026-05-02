const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('./auth.controller');
const { validateRegister, validateLogin } = require('./auth.validation');
const protect = require('../../middleware/auth');

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', protect, getMe);

module.exports = router;
