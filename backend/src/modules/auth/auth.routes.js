const express = require('express');
const rateLimit = require('express-rate-limit');

const validate = require('../../common/middlewares/validate.middleware');
const { authenticate } = require('../../common/middlewares/auth.middleware');
const authController = require('./auth.controller');
const {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} = require('./auth.validator');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many auth requests, please try again later',
    errors: [],
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', authLimiter, validate(registerValidator), authController.register);
router.post('/login', authLimiter, validate(loginValidator), authController.login);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.post(
  '/refresh-token',
  authLimiter,
  validate(refreshTokenValidator),
  authController.refreshToken,
);
router.post(
  '/forgot-password',
  authLimiter,
  validate(forgotPasswordValidator),
  authController.forgotPassword,
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordValidator),
  authController.resetPassword,
);

module.exports = router;

