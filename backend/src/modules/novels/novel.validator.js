const { body, param, query } = require('express-validator');

const novelIdParamValidator = [param('id').isUUID().withMessage('Novel id is invalid')];
const novelIdRouteValidator = [param('novelId').isUUID().withMessage('Novel id is invalid')];

const listNovelValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be greater than 0'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1 to 50'),
  query('status')
    .optional({ checkFalsy: true })
    .isIn(['ONGOING', 'COMPLETED', 'PAUSED'])
    .withMessage('Novel status is invalid'),
];

const createNovelValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('coverImage').isURL().withMessage('Cover image must be a valid URL'),
  body('author').trim().notEmpty().withMessage('Author is required'),
  body('status')
    .optional({ checkFalsy: true })
    .isIn(['ONGOING', 'COMPLETED', 'PAUSED'])
    .withMessage('Novel status is invalid'),
  body('categoryIds').optional().isArray().withMessage('Category ids must be an array'),
];

const updateNovelValidator = [
  ...novelIdParamValidator,
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
  body('coverImage').optional().isURL().withMessage('Cover image must be a valid URL'),
  body('author').optional().trim().notEmpty().withMessage('Author cannot be empty'),
  body('status')
    .optional({ checkFalsy: true })
    .isIn(['ONGOING', 'COMPLETED', 'PAUSED'])
    .withMessage('Novel status is invalid'),
  body('categoryIds').optional().isArray().withMessage('Category ids must be an array'),
];

module.exports = {
  novelIdParamValidator,
  novelIdRouteValidator,
  listNovelValidator,
  createNovelValidator,
  updateNovelValidator,
};

