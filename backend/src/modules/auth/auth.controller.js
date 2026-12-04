const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const authService = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Register successful',
    data,
  });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  return sendSuccess(res, {
    message: 'Login successful',
    data,
  });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.id);
  return sendSuccess(res, {
    message: 'Logout successful',
    data: {},
  });
});

const getMe = asyncHandler(async (req, res) => {
  const data = await authService.getMe(req.user.id);
  return sendSuccess(res, {
    message: 'Profile loaded',
    data,
  });
});

const refreshToken = asyncHandler(async (req, res) => {
  const data = await authService.refreshSession(req.body.refreshToken);
  return sendSuccess(res, {
    message: 'Token refreshed',
    data,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const data = await authService.forgotPassword(req.body.email);
  return sendSuccess(res, {
    message: 'If the email exists, a reset token has been created',
    data,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body);
  return sendSuccess(res, {
    message: 'Password reset successful',
    data: {},
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  refreshToken,
  forgotPassword,
  resetPassword,
};

