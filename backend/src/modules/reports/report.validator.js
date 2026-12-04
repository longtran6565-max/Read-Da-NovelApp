const { body, param, query } = require('express-validator');

const reportIdParamValidator = [param('id').isUUID().withMessage('Report id is invalid')];

const createReportValidator = [
  body('novelId').isUUID().withMessage('Novel id is invalid'),
  body('chapterId').optional({ checkFalsy: true }).isUUID().withMessage('Chapter id is invalid'),
  body('reason').trim().notEmpty().withMessage('Reason is required'),
  body('description').optional({ checkFalsy: true }).isString().withMessage('Description must be text'),
];

const listReportsValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be greater than 0'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1 to 50'),
  query('status')
    .optional()
    .isIn(['PENDING', 'REVIEWED', 'REJECTED'])
    .withMessage('Report status is invalid'),
];

const updateReportStatusValidator = [
  ...reportIdParamValidator,
  body('status')
    .isIn(['PENDING', 'REVIEWED', 'REJECTED'])
    .withMessage('Report status is invalid'),
];

module.exports = {
  reportIdParamValidator,
  createReportValidator,
  listReportsValidator,
  updateReportStatusValidator,
};

