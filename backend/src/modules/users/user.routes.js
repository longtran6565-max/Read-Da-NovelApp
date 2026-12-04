const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const allowRoles = require('../../common/middlewares/role.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const userController = require('./user.controller');
const {
  updateProfileValidator,
  changePasswordValidator,
  userIdParamValidator,
  listUsersValidator,
} = require('./user.validator');

const router = express.Router();

router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, validate(updateProfileValidator), userController.updateProfile);
router.put(
  '/change-password',
  authenticate,
  validate(changePasswordValidator),
  userController.changePassword,
);
router.get('/', authenticate, allowRoles('ADMIN'), validate(listUsersValidator), userController.listUsers);
router.get('/:id', authenticate, allowRoles('ADMIN'), validate(userIdParamValidator), userController.getUserById);
router.put(
  '/:id/block',
  authenticate,
  allowRoles('ADMIN'),
  validate(userIdParamValidator),
  userController.toggleBlockUser,
);
router.delete(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(userIdParamValidator),
  userController.deleteUser,
);

module.exports = router;

