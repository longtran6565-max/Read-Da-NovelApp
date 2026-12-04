const { body, param } = require('express-validator');

const chapterIdParamValidator = [param('id').isUUID().withMessage('Chapter id is invalid')];
const chapterNovelParamValidator = [
  param('novelId').isUUID().withMessage('Novel id is invalid'),
];

const createChapterValidator = [
  body('novelId').isUUID().withMessage('Novel id is invalid'),
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('chapterNumber').isInt({ min: 1 }).withMessage('Chapter number must be greater than 0'),
  body('content').trim().notEmpty().withMessage('Content is required'),
];

const updateChapterValidator = [
  ...chapterIdParamValidator,
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('chapterNumber').optional().isInt({ min: 1 }).withMessage('Chapter number is invalid'),
  body('content').optional().trim().notEmpty().withMessage('Content cannot be empty'),
];

module.exports = {
  chapterIdParamValidator,
  chapterNovelParamValidator,
  createChapterValidator,
  updateChapterValidator,
};

