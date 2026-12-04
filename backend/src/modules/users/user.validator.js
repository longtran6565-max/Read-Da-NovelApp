const { body, param, query } = require('express-validator');

const updateProfileValidator = [
  body('fullName').optional().trim().notEmpty().withMessage('Full name cannot be empty'),
  body('avatar').optional({ checkFalsy: true }).isURL().withMessage('Avatar must be a valid URL'),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .withMessage('New password must include uppercase, lowercase, and number'),
];

const userIdParamValidator = [param('id').isUUID().withMessage('User id is invalid')];

const listUsersValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be greater than 0'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1 to 50'),
  query('status')
    .optional()
    .isIn(['ACTIVE', 'BLOCKED'])
    .withMessage('Status must be ACTIVE or BLOCKED'),
];

module.exports = {
  updateProfileValidator,
  changePasswordValidator,
  userIdParamValidator,
  listUsersValidator,
};

