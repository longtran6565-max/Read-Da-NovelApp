const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const userService = require('./user.service');

const getProfile = asyncHandler(async (req, res) => {
  const data = await userService.getProfile(req.user.id);
  return sendSuccess(res, {
    message: 'Profile loaded',
    data,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const data = await userService.updateProfile(req.user.id, req.body);
  return sendSuccess(res, {
    message: 'Profile updated',
    data,
  });
});

const changePassword = asyncHandler(async (req, res) => {
  await userService.changePassword(req.user.id, req.body);
  return sendSuccess(res, {
    message: 'Password changed successfully',
    data: {},
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const { items, pagination } = await userService.listUsers(req.query);
  return sendSuccess(res, {
    message: 'Users loaded',
    data: items,
    pagination,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const data = await userService.getUserById(req.params.id);
  return sendSuccess(res, {
    message: 'User loaded',
    data,
  });
});

const toggleBlockUser = asyncHandler(async (req, res) => {
  const data = await userService.toggleBlockUser(req.params.id);
  return sendSuccess(res, {
    message: 'User status updated',
    data,
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  return sendSuccess(res, {
    message: 'User deleted',
    data: {},
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  listUsers,
  getUserById,
  toggleBlockUser,
  deleteUser,
};

