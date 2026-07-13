const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const {
  registerValidationRules,
  loginValidationRules,
  handleValidation,
} = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', authLimiter, registerValidationRules, handleValidation, register);
router.post('/login', authLimiter, loginValidationRules, handleValidation, login);
router.get('/me', protect, getMe);

module.exports = router;
