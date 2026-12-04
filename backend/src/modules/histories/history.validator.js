const { body, param } = require('express-validator');

const historyIdParamValidator = [param('id').isUUID().withMessage('History id is invalid')];

const saveHistoryValidator = [
  body('novelId').isUUID().withMessage('Novel id is invalid'),
  body('chapterId').isUUID().withMessage('Chapter id is invalid'),
  body('lastReadPosition')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Last read position must be greater than or equal to 0'),
  body('progressPercent')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Progress percent must be between 0 and 100'),
];

module.exports = {
  historyIdParamValidator,
  saveHistoryValidator,
};

