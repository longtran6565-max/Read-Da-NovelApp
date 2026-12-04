const { body, param } = require('express-validator');

const downloadIdParamValidator = [param('id').isUUID().withMessage('Download id is invalid')];

const createDownloadValidator = [
  body('novelId').isUUID().withMessage('Novel id is invalid'),
  body('chapterId').isUUID().withMessage('Chapter id is invalid'),
];

module.exports = {
  downloadIdParamValidator,
  createDownloadValidator,
};

