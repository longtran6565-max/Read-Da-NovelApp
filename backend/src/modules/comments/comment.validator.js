const { body, param } = require('express-validator');

const commentIdParamValidator = [param('id').isUUID().withMessage('Comment id is invalid')];

const createCommentValidator = [
  body('novelId').isUUID().withMessage('Novel id is invalid'),
  body('chapterId').optional({ checkFalsy: true }).isUUID().withMessage('Chapter id is invalid'),
  body('parentId').optional({ checkFalsy: true }).isUUID().withMessage('Parent id is invalid'),
  body('content').trim().notEmpty().withMessage('Content is required'),
];

const updateCommentValidator = [
  ...commentIdParamValidator,
  body('content').trim().notEmpty().withMessage('Content is required'),
];

module.exports = {
  commentIdParamValidator,
  createCommentValidator,
  updateCommentValidator,
};

